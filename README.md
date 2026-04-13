# Smart City Air Monitor

A full-stack air quality monitoring dashboard for smart city environments built with **React**, **Vite**, **Node.js**, and **Express**.  
The application aggregates pollution data from distributed JSON sensor sources, calculates average air quality indicators by district, generates alert notifications when thresholds are exceeded, and provides an interactive dashboard for visualization and device control.

## Overview

Smart City Air Monitor was designed as a modular web application that simulates a real-world environmental monitoring system. The server processes sensor readings from multiple sources, calculates pollution metrics, and exposes structured API endpoints. The client dynamically renders charts, district rankings, alert panels, and personal threshold settings without full page reloads.

In addition to monitoring and analytics, the project includes a **Command pattern** implementation for managing external air purifiers through a queued command interface.

## Key Features

- Aggregation of air quality data from distributed JSON files
- Average air quality index calculation by district
- Alert generation when pollution thresholds are exceeded
- Interactive chart visualization for gas concentration changes over time
- Ranking of the most polluted zones
- Personal threshold configuration with local persistence
- Client-side rendering with dynamic UI updates
- Command queue for managing external air purifiers
- Unit tests for both server and client logic

## Supported Pollutants

The dashboard tracks the following indicators:

- CO
- NO₂
- SO₂
- O₃
- PM2.5

## Tech Stack

### Frontend
- React
- Vite
- Recharts
- CSS

### Backend
- Node.js
- Express
- CORS

### Testing
- Vitest
- React Testing Library
- jest-dom

## Architecture

The project follows a simple full-stack client-server architecture.

- The **server** reads and aggregates sensor data from multiple JSON files
- The **business logic layer** calculates air quality metrics, detects exceeded thresholds, and generates alerts
- The **client** fetches processed data from API endpoints and updates the interface dynamically
- The **Command module** encapsulates purifier control actions and processes them through a queue

## Project Structure

```text
smart-city-air-monitor/
├─ server/
│  ├─ commands/
│  ├─ config/
│  ├─ data/
│  ├─ services/
│  ├─ tests/
│  └─ index.js
├─ src/
│  ├─ api/
│  ├─ components/
│  ├─ test/
│  ├─ App.jsx
│  ├─ main.jsx
│  └─ styles.css
├─ vite.config.js
├─ package.json
└─ README.md