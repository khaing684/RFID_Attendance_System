import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Table, Alert } from 'react-bootstrap';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { Bar } from 'react-chartjs-2';
import { useNavigate } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const SubjectAttendanceScreen = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [subjectStats, setSubjectStats] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [chartInstance, setChartInstance] = useState(null);
  
  const { userInfo } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  // Cleanup chart instance
  useEffect(() => {
    return () => {
      if (chartInstance) {
        chartInstance.destroy();
      }
    };
  }, [chartInstance]);

  // Fetch classes when component mounts
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        };

        const { data } = await axios.get('http://localhost:5000/api/classes', config);
        setClasses(data);
      } catch (err) {
        setError('Error fetching classes');
      }
    };

    fetchClasses();
  }, [userInfo]);

  // Set default date range (current month)
  useEffect(() => {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    setStartDate(firstDay.toISOString().split('T')[0]);
    setEndDate(lastDay.toISOString().split('T')[0]);
  }, []);

  const fetchSubjectAttendance = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      let url = 'http://localhost:5000/api/attendance/by-subject?';
      if (selectedClass) url += `classId=${selectedClass}&`;
      if (startDate) url += `startDate=${startDate}&`;
      if (endDate) url += `endDate=${endDate}`;

      const { data } = await axios.get(url, config);
      setSubjectStats(data.subjectStats);
      setLoading(false);
    } catch (err) {
      setError('Error fetching attendance data');
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchSubjectAttendance();
  };

  // Prepare chart data for react-chartjs-2 v3.0.5
  const chartData = {
    labels: subjectStats.map(stat => stat.subject),
    datasets: [
      {
        label: 'Attendance Percentage',
        data: subjectStats.map(stat => stat.percentage.toFixed(1)),
        backgroundColor: 'rgba(54, 162, 235, 0.6)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: 'Attendance Percentage (%)'
        }
      },
      x: {
        title: {
          display: true,
          text: 'Subjects'
        }
      }
    },
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            return `${context.raw}%`;
          }
        }
      }
    },
    maintainAspectRatio: false
  };

  return (
    <Container>
      <h1 className="my-4">Attendance by Subject</h1>
      
      <Card className="mb-4 shadow">
        <Card.Header as="h5" className="bg-primary text-white">Filter Options</Card.Header>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <Row className="align-items-end">
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Class</Form.Label>
                  <Form.Select 
                    value={selectedClass} 
                    onChange={(e) => setSelectedClass(e.target.value)}
                  >
                    <option value="">All Classes</option>
                    {classes.map(cls => (
                      <option key={cls._id} value={cls._id}>{cls.name}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Start Date</Form.Label>
                  <Form.Control 
                    type="date" 
                    value={startDate} 
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>End Date</Form.Label>
                  <Form.Control 
                    type="date" 
                    value={endDate} 
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={2}>
                <Button type="submit" variant="primary" className="w-100 mb-3" disabled={loading}>
                  {loading ? 'Loading...' : 'Apply Filters'}
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {error && <Alert variant="danger">{error}</Alert>}

      {subjectStats.length > 0 ? (
        <>
          <Card className="mb-4 shadow">
            <Card.Header as="h5" className="bg-info text-white">Attendance Chart</Card.Header>
            <Card.Body>
              <div style={{ height: '400px' }}>
                <Bar 
                  data={chartData} 
                  options={chartOptions}
                  ref={(ref) => {
                    if (ref) {
                      setChartInstance(ref);
                    }
                  }}
                />
              </div>
            </Card.Body>
          </Card>

          <Card className="shadow">
            <Card.Header as="h5" className="bg-secondary text-white">Attendance Details</Card.Header>
            <Card.Body>
              <Table responsive hover>
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Total Sessions</th>
                    <th>Present</th>
                    <th>Late</th>
                    <th>Absent</th>
                    <th>Attendance %</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {subjectStats.map((stat, index) => (
                    <tr key={index}>
                      <td>{stat.subject}</td>
                      <td>{stat.totalSessions}</td>
                      <td>{stat.present}</td>
                      <td>{stat.late}</td>
                      <td>{stat.absent}</td>
                      <td>
                        <div className="d-flex align-items-center">
                          <div 
                            className="progress me-2" 
                            style={{ height: '20px', width: '150px' }}
                          >
                            <div 
                              className={`progress-bar ${stat.percentage >= 75 ? 'bg-success' : stat.percentage >= 50 ? 'bg-warning' : 'bg-danger'}`}
                              role="progressbar" 
                              style={{ width: `${stat.percentage}%` }}
                              aria-valuenow={stat.percentage} 
                              aria-valuemin="0" 
                              aria-valuemax="100"
                            >
                              {stat.percentage.toFixed(1)}%
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <Button 
                          variant="info" 
                          size="sm" 
                          onClick={() => navigate(`/admin/attendance/subjects/${stat._id}/details`)}
                        >
                          View Details
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </>
      ) : (
        !loading && <Alert variant="info">Apply filters to view attendance statistics</Alert>
      )}
    </Container>
  );
};

export default SubjectAttendanceScreen; 