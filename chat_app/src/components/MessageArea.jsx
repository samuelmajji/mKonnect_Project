import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const Messages = ({ messages }) => {
  return (
    <div className="messages-area">
      {messages.length === 0 ? (
        <p className="no-messages">No messages yet. Start the conversation!</p>
      ) : (
        messages.map((msg, i) => (
          <div
            key={msg.id || i}
            className={`message-wrapper ${
              msg.type === "user" ? "message-user" : "message-bot"
            }`}
          >
            <div
              className={`message-bubble ${
                msg.type === "user" ? "bubble-user" : "bubble-bot"
              }`}
            >
              {/* ✅ Markdown renderer — custom elements for styling */}
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  p: ({ node, ...props }) => (
                    <p {...props} className="message-text" />
                  ),
                  ul: ({ node, ...props }) => (
                    <ul {...props} className="message-list" />
                  ),
                  li: ({ node, ...props }) => (
                    <li {...props} className="message-list-item" />
                  ),
                  strong: ({ node, ...props }) => (
                    <strong {...props} className="message-strong" />
                  ),
                }}
              >
                {msg.text}
              </ReactMarkdown>

              <p
                className={`message-time ${
                  msg.type === "user" ? "time-user" : "time-bot"
                }`}
              >
                {msg.timestamp}
              </p>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default Messages;