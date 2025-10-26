# Schedule and Holiday Management Guide

This guide explains how to use the new schedule management and holiday features in the RFID Attendance System.

## Managing Class Schedules

### 1. Bulk Create Weekly Schedule

You can create a complete weekly schedule for a class with all 6 periods per day (5 days a week) in one request:

**Example Request:**
```
POST /api/schedules/bulk
```

**Request Body:**
```json
{
  "class": "CLASS_ID",
  "schedules": [
    {
      "day": "Monday",
      "periods": [
        {"startTime": "09:00", "endTime": "10:00", "room": "Room 101", "subject": "Mathematics"},
        {"startTime": "10:00", "endTime": "11:00", "room": "Room 101", "subject": "Science"},
        {"startTime": "11:00", "endTime": "12:00", "room": "Room 101", "subject": "English"},
        {"startTime": "13:00", "endTime": "14:00", "room": "Room 101", "subject": "History"},
        {"startTime": "14:00", "endTime": "15:00", "room": "Lab 1", "subject": "Physics Lab"},
        {"startTime": "15:00", "endTime": "16:00", "room": "Lab 1", "subject": "Chemistry Lab"}
      ]
    },
    {
      "day": "Tuesday",
      "periods": [
        {"startTime": "09:00", "endTime": "10:00", "room": "Room 102", "subject": "Mathematics"},
        {"startTime": "10:00", "endTime": "11:00", "room": "Room 102", "subject": "Science"},
        {"startTime": "11:00", "endTime": "12:00", "room": "Room 102", "subject": "English"},
        {"startTime": "13:00", "endTime": "14:00", "room": "Room 102", "subject": "History"},
        {"startTime": "14:00", "endTime": "15:00", "room": "Room 102", "subject": "Room 102"},
        {"startTime": "15:00", "endTime": "16:00", "room": "Room 102", "subject": "Room 102"}
      ]
    }
    // ... add Wednesday, Thursday, Friday similarly
  ]
}
```

Note that each period now includes a `subject` field to specify the subject title.

### 2. View Schedules by Class

To view all schedules for a specific class:

```
GET /api/schedules/class/:classId
```

### 3. Delete All Class Schedules

To delete all schedules for a class (useful when you need to create a new schedule):

```
DELETE /api/schedules/class/:classId
```

### 4. Get Current Active Schedules

To see which classes are currently in session:

```
GET /api/schedules/current
```

## Managing Holidays

### 1. Create a Holiday

**Example Request:**
```
POST /api/holidays
```

**Request Body:**
```json
{
  "name": "Independence Day",
  "date": "2023-08-15",
  "description": "National holiday"
}
```

### 2. Bulk Upload Holidays

You can add multiple holidays at once:

**Example Request:**
```
POST /api/holidays/bulk
```

**Request Body:**
```json
{
  "holidays": [
    {
      "name": "New Year's Day",
      "date": "2023-01-01",
      "description": "New Year holiday"
    },
    {
      "name": "Labor Day",
      "date": "2023-05-01",
      "description": "Labor Day holiday"
    }
  ]
}
```

### 3. Get Holidays for a Year or Month

To get all holidays for a specific year:

```
GET /api/holidays?year=2023
```

For a specific month in a year:

```
GET /api/holidays?year=2023&month=5
```

### 4. Check if a Date is a Holiday

To check if a specific date is a holiday:

```
GET /api/holidays/check/2023-08-15
```

## Attendance by Subject

### 1. Get Attendance Statistics by Subject

This endpoint provides attendance statistics grouped by subject, including attendance percentages:

```
GET /api/attendance/by-subject
```

Optional query parameters:
- `classId`: Filter by specific class
- `startDate`: Start date for the attendance period (YYYY-MM-DD)
- `endDate`: End date for the attendance period (YYYY-MM-DD)

Example:
```
GET /api/attendance/by-subject?classId=ClassA_ID&startDate=2023-01-01&endDate=2023-12-31
```

The response includes:
- Total number of subjects
- For each subject:
  - Subject name
  - Total number of sessions
  - Number of present, late, and absent records
  - Attendance percentage (present + late / total sessions)

### 2. Get Student Attendance by Subject

This endpoint provides subject-wise attendance for a specific student:

```
GET /api/attendance/student/:studentId/by-subject
```

Optional query parameters:
- `startDate`: Start date for the attendance period
- `endDate`: End date for the attendance period

Example:
```
GET /api/attendance/student/123456/by-subject?startDate=2023-01-01&endDate=2023-12-31
```

## How Holidays Affect Attendance

1. When a student scans their RFID card on a holiday, the system will not record attendance and will return a message indicating it's a holiday.

2. The `getCurrentSchedules` endpoint checks for holidays before returning schedules.

3. You can create reports that exclude holidays from attendance calculations.

## Best Practices

1. Create your class schedules at the beginning of the term.
2. Add all known holidays at the beginning of the year.
3. For unexpected holidays, add them as soon as they're announced.
4. Review holiday settings regularly.
5. Use descriptive subject titles when creating schedules.
6. Use the attendance by subject endpoints to track student performance in specific subjects.

## Testing with Postman

Use the provided Postman collection to test all these features. The collection includes examples for all the operations described in this guide.