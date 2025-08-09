# Timeline Airtable

A simple, interactive timeline component built with React and TypeScript. Perfect for visualizing project schedules, tasks, or any time-based data.

## What it does

This timeline lets you:
- View tasks across multiple lanes (like a Gantt chart)
- Zoom in and out to see different time ranges
- Drag tasks to move them around
- Resize tasks by dragging the edges
- Edit task names by double-clicking
- Data persists in your browser's local storage

## Getting started

```bash
# Install dependencies
npm install

# Start the development server
npm start

# Run tests
npm test

# Build for production
npm run build
```

The app will open at `http://localhost:1234` (or whatever port Parcel assigns).

## How to use

- **Zoom**: Use the "Zoom in" and "Zoom out" buttons
- **Move tasks**: Click and drag any task to move it
- **Resize tasks**: Drag the left or right edge of a task
- **Edit names**: Double-click on a task to edit its name
- **Reset**: Click "Reset" to go back to the original data

## Project structure

```
src/
├── components/          # React components
│   ├── App.tsx         # Main app component
│   └── TimelineItem.tsx # Individual task component
├── constants/          # Default timeline data
├── utils/              # Helper functions
└── __tests__/          # Test files
```

## Tech stack

- **React 18** with TypeScript
- **Moment.js** for date handling
- **Parcel** for bundling
- **Jest** + React Testing Library for testing
- Pure CSS for styling (no frameworks)

## Features

- Responsive design that works on mobile
- Keyboard navigation support
- Automatic lane assignment for overlapping tasks
- Smart date calculations
- Local storage persistence
- Comprehensive test coverage

## Contributing

Feel free to open issues or submit pull requests. The code is pretty straightforward and well-tested.

## License

MIT