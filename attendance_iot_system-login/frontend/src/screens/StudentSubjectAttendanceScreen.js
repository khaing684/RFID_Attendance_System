import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Table, Alert, Badge } from 'react-bootstrap';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { Doughnut } from 'react-chartjs-2';

const StudentSubjectAttendanceScreen = () => {
  const { studentId } = useParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [subjectStats, setSubjectStats] = useState([]);
  const [student, setStudent] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  const { user } = useSelector((state) => state.auth);

  // Fetch student info
  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        };

        const { data } = await axios.get(`http://localhost:5000/api/students/${studentId}`, config);
        setStudent(data);
      } catch (err) {
        setError('Error fetching student data');
      }
    };

    if (studentId) {
      fetchStudent();
    }
  }, [studentId, user]);

  // Set default date range (current month)
  useEffect(() => {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    setStartDate(firstDay.toISOString().split('T')[0]);
    setEndDate(lastDay.toISOString().split('T')[0]);
  }, []);

  const fetchStudentSubjectAttendance = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      };

      let url = `http://localhost:5000/api/attendance/student/${studentId}/by-subject?`;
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

  useEffect(() => {
    if (studentId) {
      fetchStudentSubjectAttendance();
    }
  }, [studentId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchStudentSubjectAttendance();
  };

  // Calculate overall attendance
  const calculateOverallAttendance = () => {
    if (subjectStats.length === 0) return 0;
    
    const totalPresent = subjectStats.reduce((sum, stat) => sum + stat.present, 0);
    const totalLate = subjectStats.reduce((sum, stat) => sum + stat.late, 0);
    const totalSessions = subjectStats.reduce((sum, stat) => sum + stat.totalSessions, 0);
    
    if (totalSessions === 0) return 0;
    return ((totalPresent + totalLate) / totalSessions) * 100;
  };

  const overallAttendance = calculateOverallAttendance();

  // Prepare chart data
  const chartData = {
    labels: subjectStats.map(stat => stat.subject),
    datasets: [
      {
        data: subjectStats.map(stat => stat.percentage.toFixed(1)),
        backgroundColor: [
          'rgba(255, 99, 132, 0.6)',
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(75, 192, 192, 0.6)',
          'rgba(153, 102, 255, 0.6)',
          'rgba(255, 159, 64, 0.6)',
          'rgba(199, 199, 199, 0.6)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
          'rgba(255, 159, 64, 1)',
          'rgba(199, 199, 199, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    plugins: {
      tooltip: {
        callbacks: {
          label: function(context) {
            return `${context.label}: ${context.raw}%`;
          }
        }
      }
    },
    maintainAspectRatio: false
  };

  return (
    <Container>
      <h1 className="my-4">Student Subject Attendance</h1>
      
      {student && (
        <Card className="mb-4 shadow">
          <Card.Header as="h5" className="bg-primary text-white">Student Information</Card.Header>
          <Card.Body>
            <Row>
              <Col md={4}>
                <div className="d-flex flex-column align-items-center">
                  <div className="rounded-circle bg-light p-3 mb-3" style={{ width: '80px', height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className="fas fa-user fa-3x text-primary"></i>
                  </div>
                  <h3>{student.name}</h3>
                  <p className="text-muted">Student ID: {student.studentId}</p>
                  <p className="text-muted">RFID: {student.rfidId}</p>
                </div>
              </Col>
              <Col md={4} className="d-flex flex-column justify-content-center">
                <h4>Class: {student.class?.name || 'Not assigned'}</h4>
                <p>Email: {student.email}</p>
                <p>Status: {student.active ? 'Active' : 'Inactive'}</p>
              </Col>
              <Col md={4} className="d-flex justify-content-center align-items-center">
                <div className={`p-4 rounded text-center ${overallAttendance >= 75 ? 'bg-success' : overallAttendance >= 50 ? 'bg-warning' : 'bg-danger'}`} style={{ width: '180px' }}>
                  <h3 className="text-white">Attendance</h3>
                  <h2 className="text-white">{overallAttendance.toFixed(1)}%</h2>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      )}
      
      <Card className="mb-4 shadow">
        <Card.Header as="h5" className="bg-primary text-white">Filter Options</Card.Header>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <Row className="align-items-end">
              <Col md={5}>
                <Form.Group className="mb-3">
                  <Form.Label>Start Date</Form.Label>
                  <Form.Control 
                    type="date" 
                    value={startDate} 
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={5}>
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
        <Row>
          <Col md={5}>
            <Card className="mb-4 shadow">
              <Card.Header as="h5" className="bg-info text-white">Attendance Chart</Card.Header>
              <Card.Body>
                <div style={{ height: '300px' }}>
                  <Doughnut data={chartData} options={chartOptions} />
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={7}>
            <Card className="shadow">
              <Card.Header as="h5" className="bg-secondary text-white">Attendance by Subject</Card.Header>
              <Card.Body>
                <Table responsive hover>
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Present</th>
                      <th>Late</th>
                      <th>Absent</th>
                      <th>Attendance %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjectStats.map((stat, index) => (
                      <tr key={index}>
                        <td>{stat.subject}</td>
                        <td>{stat.present}</td>
                        <td>{stat.late}</td>
                        <td>{stat.absent}</td>
                        <td>
                          <Badge 
                            bg={stat.percentage >= 75 ? 'success' : stat.percentage >= 50 ? 'warning' : 'danger'}
                            style={{ fontSize: '1em', width: '60px', display: 'inline-block' }}
                          >
                            {stat.percentage.toFixed(1)}%
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      ) : (
        !loading && <Alert variant="info">No attendance data available for the selected period</Alert>
      )}
    </Container>
  );
};

export default StudentSubjectAttendanceScreen; 