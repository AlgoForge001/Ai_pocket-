"""
AI Pocket - PC Bridge (Streaming Mode + Auto-Upload)
Receives real-time audio chunks from ESP32, assembles WAV,
then auto-uploads to backend for transcription + AI analysis.

Requirements:
    pip install pyserial requests
"""

import serial
import serial.tools.list_ports
import os
import time

# ── Optional: install requests if missing ──
try:
    import requests
except ImportError:
    print("[SETUP] Installing 'requests' package...")
    os.system("pip install requests")
    import requests

# ── Config ──
BACKEND_URL = "http://localhost:3000/api/upload-audio"
BAUD_RATE = 921600
SERIAL_TIMEOUT = 5


def find_esp32():
    ports = list(serial.tools.list_ports.comports())
    for p in ports:
        desc = p.description.upper()
        if any(x in desc for x in ["CP210", "CH340", "USB SERIAL", "UART"]):
            return p.device
    return None


def read_exact(ser, n, label="data"):
    """Read exactly n bytes, blocking until done or timeout."""
    buf = bytearray()
    while len(buf) < n:
        chunk = ser.read(n - len(buf))
        if not chunk:
            print(f"\n[WARN] Timeout reading {label}: got {len(buf)}/{n} bytes")
            break
        buf.extend(chunk)
    return buf


def write_wav_file(filepath, raw_data, num_samples, sample_rate=16000, channels=1, bits=16):
    """Write a complete WAV file from raw PCM data."""
    byte_rate = sample_rate * channels * bits // 8
    data_size = len(raw_data)
    file_size = 36 + data_size

    with open(filepath, 'wb') as f:
        header = bytearray(44)
        header[0:4] = b'RIFF'
        header[4:8] = file_size.to_bytes(4, 'little')
        header[8:12] = b'WAVE'
        header[12:16] = b'fmt '
        header[16:20] = (16).to_bytes(4, 'little')
        header[20:22] = (1).to_bytes(2, 'little')       # PCM
        header[22:24] = channels.to_bytes(2, 'little')
        header[24:28] = sample_rate.to_bytes(4, 'little')
        header[28:32] = byte_rate.to_bytes(4, 'little')
        header[32:34] = (channels * bits // 8).to_bytes(2, 'little')
        header[34:36] = bits.to_bytes(2, 'little')
        header[36:40] = b'data'
        header[40:44] = data_size.to_bytes(4, 'little')
        f.write(header)
        f.write(raw_data)


def upload_to_backend(wav_path, category):
    """Upload WAV file + category to the Node.js backend."""
    try:
        print(f"\n[UPLOAD] Sending to backend ({category})...")

        with open(wav_path, "rb") as f:
            files = {"audio": (os.path.basename(wav_path), f, "audio/wav")}
            data = {"category": category}
            response = requests.post(BACKEND_URL, files=files, data=data, timeout=60)

        if response.status_code in [200, 201]:
            result = response.json()
            idea = result.get("idea", {})

            print(f"[UPLOAD] Success!")
            print(f"  Title    : {idea.get('title', 'N/A')}")
            print(f"  Category : {idea.get('category', 'N/A')}")
            print(f"  Status   : {idea.get('status', 'N/A')}")

            transcript = idea.get("transcript", "")
            if transcript:
                print(f"  Transcript: {transcript[:100]}{'...' if len(transcript) > 100 else ''}")

            summary = idea.get("summary", "")
            if summary:
                print(f"  Summary  : {summary[:100]}{'...' if len(summary) > 100 else ''}")

            if result.get("warning"):
                print(f"  Warning  : {result['warning']}")

            return result
        else:
            print(f"[UPLOAD] Failed ({response.status_code}): {response.text[:200]}")
            return None

    except requests.exceptions.ConnectionError:
        print("[UPLOAD] ERROR: Cannot connect to backend. Is 'node server.js' running?")
        return None
    except Exception as e:
        print(f"[UPLOAD] ERROR: {e}")
        return None


def main():
    port = find_esp32()
    if not port:
        print("ESP32 not found! Available ports:")
        for p in serial.tools.list_ports.comports():
            print(f"  {p.device}: {p.description}")
        return

    ser = serial.Serial(port, BAUD_RATE, timeout=SERIAL_TIMEOUT)
    print(f"Connected to {port}\n")
    print("═══════════════════════════════════════")
    print("  AI POCKET — PC Bridge (Auto-Upload)")
    print("═══════════════════════════════════════")
    print("Press button on device to start recording\n")

    try:
        while True:
            line = ser.readline()
            if not line:
                continue

            try:
                text = line.decode('utf-8', errors='ignore').strip()
            except:
                continue

            if not text:
                continue

            if text.startswith("READY"):
                print("[DEVICE] Ready!\n")

            elif text.startswith("STREAM_START"):
                # Extract category (e.g. "STREAM_START:Idea")
                category = text.split(":", 1)[1] if ":" in text else "Other"
                print(f"\n[REC] Recording started [{category}]... receiving audio chunks")
                audio_data = bytearray()
                chunk_count = 0
                start_time = time.time()

                # Keep reading chunks until STREAM_END
                while True:
                    line = ser.readline()
                    if not line:
                        continue

                    try:
                        text = line.decode('utf-8', errors='ignore').strip()
                    except:
                        continue

                    if not text:
                        continue

                    if text.startswith("CHUNK:"):
                        chunk_bytes = int(text.split(":")[1])
                        chunk_data = read_exact(ser, chunk_bytes, f"chunk {chunk_count}")

                        if len(chunk_data) == chunk_bytes:
                            audio_data.extend(chunk_data)
                            chunk_count += 1
                            elapsed = time.time() - start_time
                            duration = len(audio_data) / (16000 * 2)
                            print(f"  Chunks: {chunk_count} | Audio: {duration:.1f}s | Elapsed: {elapsed:.1f}s", end='\r')
                        else:
                            print(f"\n[WARN] Incomplete chunk: got {len(chunk_data)}/{chunk_bytes}")

                    elif text.startswith("STREAM_END:"):
                        total_samples = int(text.split(":")[1])
                        print(f"\n\n[REC] Stream ended. Total samples: {total_samples}")
                        print(f"[REC] Received data: {len(audio_data)} bytes ({len(audio_data)//2} samples)")

                        if len(audio_data) > 0:
                            actual_samples = len(audio_data) // 2

                            # Save WAV locally
                            save_path = os.path.join(os.path.dirname(__file__), "recording.wav")
                            write_wav_file(save_path, audio_data, actual_samples)

                            duration = actual_samples / 16000
                            print(f"[REC] Saved: {save_path}")
                            print(f"[REC] Duration: {duration:.2f}s | Chunks: {chunk_count}")

                            # Auto-upload to backend
                            result = upload_to_backend(save_path, category)

                            # Send response back to ESP32
                            if result and result.get("success"):
                                idea = result.get("idea", {})
                                summary = idea.get("summary", "Saved successfully!")
                                # Truncate for OLED (max ~63 chars for 3 lines)
                                response_text = summary[:63]
                                ser.write(f"TEXT:{response_text}\n".encode())
                                print(f"\n[ESP32] Sent: TEXT:{response_text}")
                            else:
                                ser.write(b"TEXT:Saved locally\n")
                                print("[ESP32] Sent: TEXT:Saved locally")
                        else:
                            print("[REC] ERROR: No audio data received")
                            ser.write(b"ERROR\n")

                        print("")  # blank line
                        break  # Exit chunk-reading loop

            elif text.startswith("I2S_OK") or text.startswith("OLED_OK"):
                print(f"[INIT] {text}")
            else:
                print(f"[ESP32] {text}")

    except KeyboardInterrupt:
        print("\nStopped")
    finally:
        ser.close()


if __name__ == "__main__":
    main()