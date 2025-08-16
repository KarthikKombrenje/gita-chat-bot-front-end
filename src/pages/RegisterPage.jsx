// pages/RegisterPage.jsx
import React, { useState } from "react";
import { Form, Button, Card, Container, Row, Col } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

const RegisterPage = () => {
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const navigate = useNavigate();
  React.useEffect(() => {
    localStorage.removeItem("token");
  }, []);
  const handleRegister = async () => {
    try {
      const response = await fetch("http://localhost:8000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem("token", data.access_token);
        navigate("/chat");
      } else {
        alert("Registration failed.");
      }
    } catch (error) {
      console.error("Registration error:", error);
    }
  };

  return (
    <Container fluid className="vh-100 p-0">
      <Row className="h-100">
        {/* Left Panel */}
        <Col md={6} className="d-none d-md-flex flex-column justify-content-center align-items-center text-white" style={styles.leftPanel}>
          <h1 className="display-4 fw-bold">Join Gita GPT</h1>
          <p className="fs-5 text-center px-5">
            Register to explore spiritual wisdom through AI.
          </p>
        </Col>

        {/* Right Panel */}
        <Col md={6} xs={12} className="d-flex justify-content-center align-items-center bg-light">
          <Card style={styles.card}>
            <Card.Body>
              <h2 className="text-center mb-4">Register</h2>
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Username</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter username"
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="Enter email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="Enter password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                </Form.Group>

                <Button className="w-100 mb-3" variant="success" onClick={handleRegister}>
                  Register
                </Button>

                <div className="text-center">
                  <span>Already have an account? </span>
                  <a href="/login">Login here</a>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

const styles = {
  leftPanel: {
    background: "linear-gradient(135deg, #4d79ff, #8ab6ff)",
    padding: "2rem",
  },
  card: {
    width: "100%",
    maxWidth: "400px",
    padding: "2rem",
    borderRadius: "1rem",
    boxShadow: "0 0 20px rgba(0,0,0,0.1)",
    backgroundColor: "white",
  },
};

export default RegisterPage;
