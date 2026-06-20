# Project Name

**AI Pocket Idea Recorder**

---

# PRD (Product Requirement Document)

## Problem

Bahut baar hume achanak koi business idea, app idea ya project idea aata hai.

Lekin:

* Phone unlock karna padta hai
* Notes app open karni padti hai
* Idea bhool jaata hai

Isliye ek dedicated pocket device banayenge.

---

## Solution

Ek small handheld AI device.

User:

```text
Button Dabao
↓
Idea Bolo
↓
Save Ho Jaye
```

Aur baad mein AI us idea ko analyze kare.

---

# Final User Flow

## Phase 1 (MVP)

User button press kare

↓

OLED par:

```text
Listening...
```

↓

User idea bole

↓

Voice save ho

↓

ESP32 server ko upload kare

↓

Server speech-to-text kare

↓

Database mein save ho

↓

OLED par:

```text
Saved ✓
```

---

## Phase 2

AI automatically generate kare:

```text
Summary
Business Potential
Features
Roadmap
Improvements
```

---

## Phase 3

Dashboard

```text
All Ideas

Fishing App
Blood Donation App
AI Teacher
Attendance System
```

---

# Hardware

## ESP32

Main controller

## OLED

Display

## Push Button

Recording Start/Stop

## INMP441

Microphone

## Battery

Portable power

---

# Software Architecture

```text
ESP32 Firmware
        │
        ▼
Node.js Backend
        │
        ▼
Whisper STT
        │
        ▼
Database
        │
        ▼
Web Dashboard
```

---

# Roadmap

## Step 1

OLED Working

Current Stage

```text
IN PROGRESS
```

---

## Step 2

Emoji Face Display

OLED pe:

😊 Idle

🎤 Recording

☁ Uploading

✅ Saved

❌ Error

---

## Step 3

Time Display

OLED Home Screen:

```text
09:45 PM

😊 Ready

Press Button
```

---

## Step 4

Button Integration

Single Press

```text
Start Recording
```

Long Press

```text
Sync Notes
```

---

## Step 5

Microphone Integration

INMP441 connect karna

Audio capture karna

WAV file generate karna

---

## Step 6

WiFi Integration

ESP32 → Backend

Audio upload

---

## Step 7

Backend

Node.js + Express

Routes:

```text
/upload-audio

/get-ideas

/get-summary
```

---

## Step 8

Database

MongoDB

Collections:

```text
Ideas

title
audio
transcript
summary
createdAt
```

---

## Step 9

Whisper

Audio

↓

Text

---

## Step 10

Dashboard

React

Ideas list

Search

Filters

Audio playback

AI suggestions

---


