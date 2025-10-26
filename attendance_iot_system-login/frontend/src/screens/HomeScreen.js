import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

const HomeScreen = () => {
  const { userInfo: user } = useSelector((state) => state.auth);

  return (
    <div className="py-5">
      <Container>
        <h1 className="text-center mb-4">Welcome to RFID Attendance System</h1>
        
        {!user ? (
          <Row className="justify-content-md-center">
            <Col md={6}>
              <Card className="p-4">
                <Card.Body>
                  <Card.Title>Get Started</Card.Title>
                  <Card.Text>
                    Please login to access the attendance system
                  </Card.Text>
                  <Link to="/login">
                    <Button variant="primary">Login</Button>
                  </Link>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        ) : user.role === 'student' ? (
          <Row className="justify-content-md-center">
            <Col md={6}>
              <Card className="mb-3">
                <Card.Body>
                  <Card.Title>My Attendance Dashboard</Card.Title>
                  <Card.Text>View your attendance statistics and records</Card.Text>
                  <Link to="/dashboard">
                    <Button variant="primary">Go to Dashboard</Button>
                  </Link>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        ) : (
          <Row>
            <Col md={4}>
              <Card className="mb-3">
                <Card.Body>
                  <Card.Title>Students</Card.Title>
                  <Card.Text>Manage student records and RFID cards</Card.Text>
                  <Link to="/admin/students">
                    <Button variant="outline-primary" className="me-2">Manage Students</Button>
                  </Link>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="mb-3">
                <Card.Body>
                  <Card.Title>Attendance</Card.Title>
                  <Card.Text>Record and view attendance data</Card.Text>
                  <Link to="/admin/attendance">
                    <Button variant="outline-primary">View Attendance</Button>
                  </Link>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="mb-3">
                <Card.Body>
                  <Card.Title>Reports</Card.Title>
                  <Card.Text>Generate attendance reports</Card.Text>
                  <Link to="/admin/attendance/report">
                    <Button variant="outline-primary">Generate Reports</Button>
                  </Link>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        )}
      </Container>
    </div>
  );
};

export default HomeScreen; 