import React, { useState, useEffect } from 'react';
import { Table, Card, Container, Row, Col, ProgressBar, Badge } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useSelector } from 'react-redux';
import Message from '../components/Message';
import Loader from '../components/Loader';

const SubjectAttendanceDetailScreen = () => {
    const [attendanceData, setAttendanceData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const { subjectId } = useParams();
    const { user } = useSelector((state) => state.auth);

    useEffect(() => {
        fetchAttendanceData();
    }, [subjectId]);

    const fetchAttendanceData = async () => {
        try {
            setLoading(true);
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            };

            const { data } = await axios.get(
                `http://localhost:5000/api/subjects/${subjectId}/attendance`,
                config
            );
            setAttendanceData(data);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch attendance data');
        } finally {
            setLoading(false);
        }
    };

    const getProgressVariant = (percentage) => {
        if (percentage >= 80) return 'success';
        if (percentage >= 60) return 'warning';
        return 'danger';
    };

    const getAttendanceStatus = (percentage) => {
        if (percentage >= 80) return 'Good Standing';
        if (percentage >= 60) return 'Warning';
        return 'Critical';
    };

    if (loading) return <Loader />;
    if (error) return <Message variant="danger">{error}</Message>;
    if (!attendanceData) return null;

    return (
        <Container>
            <Row className="mb-4">
                <Col>
                    <h1>{attendanceData.subject.name} Attendance</h1>
                    <h5 className="text-muted">Subject Code: {attendanceData.subject.code}</h5>
                </Col>
            </Row>

            <Row className="mb-3">
                <Col>
                    <div className="d-flex justify-content-end mb-2">
                        <Badge bg="success" className="me-2">≥80% Good</Badge>
                        <Badge bg="warning" className="me-2">60-79% Warning</Badge>
                        <Badge bg="danger">＜60% Critical</Badge>
                    </div>
                </Col>
            </Row>

            <Card>
                <Card.Body>
                    <Table striped bordered hover responsive>
                        <thead>
                            <tr>
                                <th>Student ID</th>
                                <th>Name</th>
                                <th>Attendance Rate</th>
                                <th>Present</th>
                                <th>Late</th>
                                <th>Absent</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {attendanceData.attendanceData.map((data) => (
                                <tr key={data.student._id}>
                                    <td>{data.student.studentId}</td>
                                    <td>{data.student.name}</td>
                                    <td style={{ minWidth: '200px' }}>
                                        <ProgressBar
                                            now={data.attendance.percentage}
                                            variant={getProgressVariant(data.attendance.percentage)}
                                            label={`${data.attendance.percentage}%`}
                                            style={{ height: '20px' }}
                                        />
                                    </td>
                                    <td>{data.attendance.presentCount}</td>
                                    <td>{data.attendance.lateCount}</td>
                                    <td>{data.attendance.absentCount}</td>
                                    <td>
                                        <Badge 
                                            bg={getProgressVariant(data.attendance.percentage)}
                                        >
                                            {getAttendanceStatus(data.attendance.percentage)}
                                        </Badge>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </Card.Body>
            </Card>

            <Card className="mt-4">
                <Card.Header>
                    <h4>Summary</h4>
                </Card.Header>
                <Card.Body>
                    <Row>
                        <Col md={4}>
                            <Card className="text-center h-100">
                                <Card.Body>
                                    <h3>{attendanceData.subject.totalHours}</h3>
                                    <p className="text-muted mb-0">Total Classes</p>
                                </Card.Body>
                            </Card>
                        </Col>
                        <Col md={4}>
                            <Card className="text-center h-100">
                                <Card.Body>
                                    <h3>
                                        {Math.round(
                                            attendanceData.attendanceData.reduce(
                                                (acc, curr) => acc + curr.attendance.percentage, 
                                                0
                                            ) / attendanceData.attendanceData.length
                                        )}%
                                    </h3>
                                    <p className="text-muted mb-0">Average Attendance</p>
                                </Card.Body>
                            </Card>
                        </Col>
                        <Col md={4}>
                            <Card className="text-center h-100">
                                <Card.Body>
                                    <h3>
                                        {attendanceData.attendanceData.filter(
                                            data => data.attendance.percentage >= 80
                                        ).length}
                                    </h3>
                                    <p className="text-muted mb-0">Students in Good Standing</p>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default SubjectAttendanceDetailScreen; 