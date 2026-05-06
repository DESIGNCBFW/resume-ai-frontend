# ResumeAI — Intelligent Resume Analysis Engine

ResumeAI is a web-based application that evaluates resumes against job descriptions to determine candidate-job alignment. The system generates a match score, identifies relevant and missing skills, and provides actionable recommendations to improve positioning for targeted roles.

---

## Overview

This project is designed to assist job seekers in optimizing their resumes for specific opportunities. By leveraging structured analysis and natural language processing on the backend, ResumeAI helps users better understand how their experience aligns with job requirements.

---

## Core Features

- Resume upload support (PDF and DOCX formats)
- Analysis against one or multiple job descriptions
- Match scoring with visual representation
- Identification of matched and missing skills
- Automated recommendations for resume improvement
- Career role suggestions based on profile alignment
- Multi-job comparison (up to three job descriptions)

---

## Technology Stack

### Frontend
- React.js
- Axios for HTTP requests
- Custom CSS for responsive and modern UI design

### Backend (Expected)
- Flask-based API
- Resume parsing and NLP-driven skill extraction
- Endpoint: `POST http://127.0.0.1:5000/upload`

---

## Project Structure
src/
├── App.js # Main application logic
├── App.css # Styling and UI layout
├── index.js # Entry point for React
├── App.test.js # Basic testing setup
├── reportWebVitals.js # Performance monitoring
└── setupTests.js # Testing configuration


---

## Installation

### 1. Clone the repository
```bash
git clone https://github.com/your-username/resume-ai.git
cd resume-ai

### Install dependencies
npm install

### Run the frontend application
npm start
### Run the backend application

python app.py


### Usage
Upload a resume file (PDF or DOCX)
Enter one or more job descriptions
Execute the analysis
Review the results:
Match score
Matched skills
Missing skills
Suggested improvements
Career recommendations
Testing

### Run the test suite using:

npm test

## Limitations
Requires a locally running backend service
No authentication or user account system
Resume parsing accuracy depends on backend implementation
Limited to three job descriptions per session