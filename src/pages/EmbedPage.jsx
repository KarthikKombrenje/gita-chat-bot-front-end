// EmbedPage.jsx
import React, { useState } from "react";
import axios from "axios";
import { Container, Row, Col, Card, Form, Button, Spinner, Alert } from "react-bootstrap";

const EmbedPage = () => {
  const [pdfFile, setPdfFile] = useState(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const base = import.meta.env.VITE_API_BASE_URL;
  const handleFileChange = (e) => {
    setPdfFile(e.target.files[0]);
    setStatus("");
    setError("");
  };

  const handleEmbed = async () => {
    if (!pdfFile) {
      setError("Please upload a PDF file.");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setError("Login required.");
      return;
    }

    const formData = new FormData();
    formData.append("pdf_files", pdfFile);

    try {
      setLoading(true);
      setStatus("");
      setError("");

      const res = await axios.post(`${base}/api/embed`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setStatus(res.data.message);
    } catch (err) {
      setError(err.response?.data?.detail || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-5">
      <Row className="justify-content-center">
        <Col md={8} lg={6}>
          <Card className="shadow-lg border-0 rounded-4">
            <Card.Body>
              <h3 className="mb-4 text-center">📄 Embed PDF to Gita GPT</h3>

              <Form.Group controlId="formFile">
                <Form.Label>Select a PDF file:</Form.Label>
                <Form.Control type="file" accept="application/pdf" onChange={handleFileChange} />
              </Form.Group>

              <div className="d-grid mt-4">
                <Button variant="primary" onClick={handleEmbed} disabled={loading}>
                  {loading ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      Uploading...
                    </>
                  ) : (
                    "Upload and Embed"
                  )}
                </Button>
              </div>

              {status && <Alert variant="success" className="mt-3">{status}</Alert>}
              {error && <Alert variant="danger" className="mt-3">{error}</Alert>}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default EmbedPage;
