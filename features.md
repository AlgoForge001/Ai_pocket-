# AI Pocket Recorder - Frontend Features & Requirements

## Overview

AI Pocket Recorder is an AI-powered voice idea capture system.

Users record ideas through an ESP32 device. Audio is uploaded to the backend, converted into text, analyzed by AI, and stored for future access.

The frontend acts as the central dashboard for viewing, organizing, searching, and managing ideas.

---

# Version 1 (MVP)

## Dashboard

### Purpose

Provide a quick overview of the user's activity.

### Features

* Total Ideas Count
* Ideas Created This Week
* Total Recordings
* Recent Activity Feed
* Quick Access to Latest Ideas
* Quick Record Status Overview

### Widgets

* Total Ideas
* Total Notes
* Total Reminders
* Last Synced
* Most Recent Idea

---

# Ideas Page

### Purpose

Main area for managing recorded ideas.

### Features

* View all ideas
* Search ideas
* Filter by category
* Sort by newest
* Sort by oldest
* Delete idea
* Open idea details

### Idea Card

Each idea should display:

* Title
* Category
* Creation Date
* AI Score
* Short Summary
* Status

---

# Idea Details Page

### Purpose

View complete information about a recorded idea.

### Sections

#### Transcript

Displays the raw speech-to-text result.

#### AI Summary

Displays AI-generated summary.

#### Business Analysis

Displays:

* Business Potential
* Difficulty Level
* Market Opportunity
* Target Audience

#### Features

Displays suggested product features.

#### Improvements

Displays AI recommendations.

#### Audio Player

Allows playback of original recording.

### Actions

* Edit Title
* Delete Idea
* Download Transcript
* Download Audio

---

# Recordings Page

### Purpose

Manage uploaded audio files.

### Features

* View all recordings
* Audio playback
* Recording duration
* Upload date
* Delete recording

### Recording Card

* Recording Name
* Duration
* Category
* Upload Date

---

# Settings Page

### User Settings

* User Name
* Profile Information

### Device Settings

* Device Name
* Last Sync Time

### AI Settings

* AI Analysis Mode
* Preferred Summary Style

### Appearance

* Light Mode
* Dark Mode

---

# Navigation Structure

Dashboard
Ideas
Recordings
Settings

---

# Version 2 Features

## Notes

### Purpose

Store normal notes that are not business ideas.

### Features

* Create note
* Edit note
* Delete note
* Search notes

---

## Reminders

### Purpose

Store voice-based reminders.

### Features

* Upcoming reminders
* Completed reminders
* Reminder status tracking
(like notion have ) 

---

## Favorites

### Purpose

Save important ideas.

### Features

* Bookmark idea
* View favorites
* Remove favorite

---

## Global Search

### Purpose

Search across all content.

### Search Areas

* Titles
* Transcripts
* Summaries
* Features
* Categories

---

# Version 3 Features

## Analytics Dashboard

### Metrics

* Ideas Per Month
* Ideas Per Category
* Recording Frequency
* Average AI Score

### Charts

* Monthly Activity
* Category Distribution
* Idea Growth

---

## AI Insights

### Purpose

Provide intelligent summaries about user data.

### Examples

* Most Common Topic
* Most Frequent Category
* Highest Scoring Idea
* Most Active Month

---

## Collections

### Purpose

Group ideas into folders.

### Examples

* Startup Ideas
* College Projects
* Freelancing
* Content Ideas
* Personal Notes

### Features

* Create Collection
* Add Idea to Collection
* Remove Idea from Collection

---

## Export Center

### Supported Formats

* PDF
* TXT
* Markdown
* JSON

### Export Options

* Single Idea
* Entire Collection
* All User Data

---

# Database Entities

## Idea

* title
* category
* audioPath
* transcript
* summary
* analysis
* duration
* status
* createdAt

## Recording

* fileName
* path
* duration
* uploadDate

## Collection

* name
* description
* ideas

## User

* name
* email
* preferences

---

# Recommended Tech Stack

Frontend:

* React
* Tailwind CSS
* React Router
* Axios

State Management:

* Context API or Zustand

Charts:

* Recharts

Icons:

* Lucide React

Notifications:

* React Hot Toast

Backend:

* Node.js
* Express

Database:

* MongoDB

AI:

* OpenAI Whisper
* Claude API

---

# Final MVP Scope

Build only:

1. Dashboard
2. Ideas Page
3. Idea Details Page
4. Recordings Page
5. Settings Page

Everything else can be added in future versions.

