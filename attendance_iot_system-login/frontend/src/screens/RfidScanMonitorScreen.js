import React, { useState, useEffect } from 'react';
import { Card, Alert, Table, Badge, Container, Row, Col } from 'react-bootstrap';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import mqtt from 'mqtt';

const RfidScanMonitorScreen = () => {
  const [latestScan, setLatestScan] = useState(null);
  const [recentScans, setRecentScans] = useState([]);
  const [error, setError] = useState(null);
  const [mqttConnected, setMqttConnected] = useState(false);
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!userInfo) {
      navigate('/login');
      return;
    }

    // Connect to MQTT broker
    const client = mqtt.connect('ws://localhost:9001', {
      clientId: 'web_' + Math.random().toString(16).substr(2, 8),
      clean: true,
      connectTimeout: 4000,
      reconnectPeriod: 1000,
    });

    // Handle connection
    client.on('connect', () => {
      console.log('Connected to MQTT broker');
      setMqttConnected(true);
      setError(null);
      
      // Subscribe to scan data topic
      client.subscribe('rfid/scan-data', (err) => {
        if (err) {
          console.error('Error subscribing to topic:', err);
          setError('Failed to subscribe to scan updates');
        }
      });
    });

    // Handle incoming messages
    client.on('message', (topic, message) => {
      try {
        const scanData = JSON.parse(message.toString());
        
        // Update latest scan
        setLatestScan(scanData);
        
        // Update recent scans (keep last 10)
        setRecentScans(prevScans => {
          const newScans = [scanData, ...prevScans];
          return newScans.slice(0, 10);
        });
      } catch (err) {
        console.error('Error processing scan data:', err);
        setError('Error processing scan data');
      }
    });

    // Handle errors
    client.on('error', (err) => {
      console.error('MQTT Error:', err);
      setError('Connection error');
      setMqttConnected(false);
    });

    // Handle disconnection
    client.on('close', () => {
      console.log('Disconnected from MQTT broker');
      setMqttConnected(false);
    });

    // Cleanup on unmount
    return () => {
      client.end();
    };
  }, [userInfo, navigate]);

  const formatTime = (timeString) => {
    const date = new Date(timeString);
    return date.toLocaleTimeString();
  };

  return (
    <Container>
      <h1 className="my-4">RFID Real-time Monitor</h1>
      
      {!mqttConnected && (
        <Alert variant="warning">
          <i className="fas fa-exclamation-triangle me-2"></i>
          Connecting to real-time updates...
        </Alert>
      )}
      
      {error && (
        <Alert variant="danger">
          <i className="fas fa-exclamation-circle me-2"></i>
          {error}
        </Alert>
      )}
      
      {latestScan ? (
        <Card className="mb-4 shadow border-0">
          <Card.Header as="h5" className="bg-primary text-white">
            Latest Check-in
          </Card.Header>
          <Card.Body>
            <Row>
              <Col md={4}>
                <div className="d-flex flex-column align-items-center">
                  <div className="rounded-circle bg-light p-3 mb-3" style={{ width: '80px', height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className="fas fa-user fa-3x text-primary"></i>
                  </div>
                  <h3>{latestScan.student.name}</h3>
                  <p className="text-muted">Student ID: {latestScan.student.studentId}</p>
                </div>
              </Col>
              <Col md={4} className="d-flex flex-column justify-content-center">
                <h4>
                  <i className="fas fa-book-open me-2"></i>
                  {latestScan.class.name}
                </h4>
                <p className="mb-1">
                  <i className="fas fa-chalkboard me-2"></i>
                  {latestScan.schedule?.subject?.name || 'No subject'}
                </p>
                <p className="mb-2">
                  <i className="fas fa-calendar me-2"></i>
                  {latestScan.schedule?.day || 'No schedule'}
                </p>
                <p>
                  <i className="fas fa-clock me-2"></i>
                  {latestScan.schedule?.startTime || '-'} - {latestScan.schedule?.endTime || '-'}
                </p>
                <p>
                  <i className="fas fa-map-marker-alt me-2"></i>
                  {latestScan.rfidDevice?.location || 'Unknown location'}
                </p>
              </Col>
              <Col md={4} className="d-flex justify-content-center align-items-center">
                <div className={`p-4 rounded text-center ${latestScan.status === 'present' ? 'bg-success' : 'bg-warning'}`} style={{ width: '180px' }}>
                  <h3 className="text-white">{latestScan.status.toUpperCase()}</h3>
                  <h4 className="text-white">
                    {formatTime(latestScan.checkinTime)}
                  </h4>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      ) : (
        <Alert variant="info">
          <i className="fas fa-info-circle me-2"></i>
          Waiting for RFID scans...
        </Alert>
      )}

      <Card className="shadow border-0">
        <Card.Header as="h5" className="bg-secondary text-white">
          Recent Scans
        </Card.Header>
        <Card.Body>
          <Table responsive hover>
            <thead>
              <tr>
                <th>Time</th>
                <th>Student</th>
                <th>ID</th>
                <th>Class</th>
                <th>Subject</th>
                <th>Status</th>
                <th>Device Location</th>
              </tr>
            </thead>
            <tbody>
              {recentScans.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center">No recent scans</td>
                </tr>
              ) : (
                recentScans.map((scan, index) => (
                  <tr key={index}>
                    <td>{formatTime(scan.checkinTime)}</td>
                    <td>{scan.student.name}</td>
                    <td>{scan.student.studentId}</td>
                    <td>{scan.class.name}</td>
                    <td>{scan.schedule?.subject?.name || '-'}</td>
                    <td>
                      <Badge bg={scan.status === 'present' ? 'success' : 'warning'}>
                        {scan.status}
                      </Badge>
                    </td>
                    <td>{scan.rfidDevice?.location || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default RfidScanMonitorScreen; 