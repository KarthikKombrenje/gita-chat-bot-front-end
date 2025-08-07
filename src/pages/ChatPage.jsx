import React, { useState, useEffect } from "react";
import {
  Navbar,
  Container,
  Row,
  Col,
  Stack,
  ListGroup,
  Button,
  Form,
  InputGroup,
  Spinner,
  Modal,
} from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";

export default function ChatPage() {
  const [chats, setChats] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [messages, setMessages] = useState({});
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);

  const base = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");

  const currentMessages = messages[currentChatId] || [];
  const currentTitle = chats.find((c) => c.id === currentChatId)?.title;

  useEffect(() => {
    const fetchAllChats = async () => {
      try {
        const res = await fetch(`${base}/api/showAllQuestions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();

        if (data && data.question?.length > 0) {
          const fetchedChatTitles = data.question.map((title, index) => ({
            id: Date.now() + index,
            title,
          }));

          const uniqueChats = [];
          const seen = new Set();
          for (const c of fetchedChatTitles) {
            if (!seen.has(c.title)) {
              seen.add(c.title);
              uniqueChats.push(c);
            }
          }

          setChats(uniqueChats);
          if (uniqueChats.length > 0 && !currentChatId) {
            setCurrentChatId(uniqueChats[0].id);
          }

          await Promise.all(
            uniqueChats.map(async (chat) => {
              const res = await fetch(`${base}/api/findChatByName`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ chat_name: chat.title }),
              });

              const data = await res.json();
              if (data && data.chats?.length > 0) {
                const structuredMsgs = data.chats.flatMap((item, idx) => [
                  { id: Date.now() + idx * 2, role: "user", text: item.question },
                  { id: Date.now() + idx * 2 + 1, role: "bot", text: item.answer },
                ]);

                setMessages((prev) => ({
                  ...prev,
                  [chat.id]: structuredMsgs,
                }));
              }
            })
          );
        }
      } catch (err) {
        console.error("Error fetching chats:", err);
      }
    };

    fetchAllChats();
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading || !currentChatId) return;

    const userText = input.trim();
    addMessage("user", userText);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`${base}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ question: userText }),
      });
      const data = await res.json();
      addMessage("bot", data.answer || "(placeholder answer)");

      await fetch(`${base}/api/saveChats`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          chat_name: currentTitle,
          question: userText,
          answer: data.answer,
        }),
      });
    } catch (err) {
      console.error(err);
      addMessage("bot", "Sorry – server error. Please try again!");
    } finally {
      setLoading(false);
    }
  };

  const addMessage = (role, text) => {
    setMessages((prev) => ({
      ...prev,
      [currentChatId]: [...(prev[currentChatId] || []), { id: Date.now(), role, text }],
    }));
  };

  const handleNewChat = () => {
    const hasEmptyChat = chats.some((chat) => {
      const msgs = messages[chat.id];
      return !msgs || msgs.length === 0;
    });

    if (hasEmptyChat) {
      setShowWarningModal(true);
      return;
    }

    const newId = Date.now();
    const newTitle = `Question ${chats.length + 1}`;
    setChats([...chats, { id: newId, title: newTitle }]);
    setMessages({ ...messages, [newId]: [] });
    setCurrentChatId(newId);
  };

  return (
    <Container fluid className="vh-100 d-flex flex-column p-0">
      <Navbar bg="dark" variant="dark" className="shadow-sm">
        <Container fluid>
          <Navbar.Brand className="fw-semibold">Gita GPT</Navbar.Brand>
          <div className="d-flex gap-2 ms-auto">
  <Button
    size="sm"
    variant="outline-warning"
    onClick={() => (window.location.href = "/embed")}
  >
    Embed PDF
  </Button>
  <Button
    size="sm"
    variant="outline-light"
    onClick={() => {
      localStorage.removeItem("token");
      window.location.href = "/";
    }}
  >
    Logout
  </Button>
</div>
        </Container>
      </Navbar>

      <Row className="flex-grow-1 m-0">
        <Col md={3} className="border-end p-0 bg-light">
          <Stack gap={2} className="h-100">
            <div className="flex-grow-1 overflow-auto">
              <ListGroup variant="flush">
                {chats.map((chat) => (
                  <ListGroup.Item
                    key={chat.id}
                    action
                    active={chat.id === currentChatId}
                    onClick={() => setCurrentChatId(chat.id)}
                    className="text-truncate"
                  >
                    {chat.title}
                  </ListGroup.Item>
                ))}
              </ListGroup>
            </div>
            <div className="border-top p-2">
              <Button variant="primary" className="w-100" onClick={handleNewChat}>
                New Chat
              </Button>
            </div>
          </Stack>
        </Col>

        <Col md={9} className="d-flex flex-column p-0 bg-white">
          <div className="flex-grow-1 overflow-auto p-3" id="chat-scroll">
            {currentChatId ? (
              <>
                {currentMessages.map((m) => (
                  <div
                    key={m.id}
                    className={`d-flex mb-3 ${
                      m.role === "user" ? "justify-content-end" : "justify-content-start"
                    }`}
                  >
                    <div
                      className={`p-2 rounded-3 shadow-sm ${
                        m.role === "user" ? "bg-primary text-white" : "bg-light border"
                      }`}
                      style={{ maxWidth: "75%" }}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="d-flex mb-3 justify-content-start">
                    <div className="p-2 rounded-3 bg-light border d-flex align-items-center gap-2">
                      <Spinner animation="border" size="sm" />
                      <span className="small">Thinking…</span>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-muted h-100 d-flex align-items-center justify-content-center">
                Loading chat...
              </div>
            )}
          </div>

          {currentChatId && (
            <Form onSubmit={handleSend} className="border-top p-2 bg-light">
              <InputGroup>
                <Form.Control
                  placeholder="Ask anything…"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={loading}
                />
                <Button type="submit" disabled={loading || !input.trim()}>
                  {loading ? <Spinner animation="border" size="sm" /> : "Send"}
                </Button>
              </InputGroup>
            </Form>
          )}
        </Col>
      </Row>

      <Modal show={showWarningModal} onHide={() => setShowWarningModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Wait a moment</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          You have an unanswered chat. Please complete it before starting a new one.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowWarningModal(false)}>
            Okay
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}
