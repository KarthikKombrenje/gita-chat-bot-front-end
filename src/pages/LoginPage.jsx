// pages/LoginPage.jsx
import React, { useState } from "react";
import { Form, Button, Card, Container, Row, Col } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  React.useEffect(() => {
    localStorage.removeItem("token");
  }, []);
  const handleLogin = async () => {
    try {
      const response = await fetch("http://localhost:8000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem("token", data.access_token);
        navigate("/chat");
      } else {
        alert("Login failed.");
      }
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  return (
    <Container fluid className="vh-100 p-0">
      <Row className="h-100">
        {/* Left Panel */}
        <Col md={6} className="d-none d-md-flex flex-column justify-content-center align-items-center text-white" style={styles.leftPanel}>
          <h1 className="display-4 fw-bold">Gita GPT</h1>
          <p className="fs-5 text-center px-5">
            "Speak to Krishna. Get answers from the Gita."  
          </p>
        </Col>

        {/* Right Panel */}
        <Col md={6} xs={12} className="d-flex justify-content-center align-items-center bg-light">
          <Card style={styles.card}>
            <Card.Body>
              <h2 className="text-center mb-4">Login</h2>
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Username</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </Form.Group>

                <Button className="w-100 mb-3" variant="primary" onClick={handleLogin}>
                  Login
                </Button>

                <div className="text-center">
                  <span>New user? </span>
                  <a href="/register">Register here</a>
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

export default LoginPage;
