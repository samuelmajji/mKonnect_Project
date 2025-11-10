const Messages = ({ messages }) => {
  return (
    <div className="messages-area">
      {messages.length === 0 ? (
        <p className="no-messages">No messages yet. Start the conversation!</p>
      ) : (
        messages.map((msg) => (
          <div
            key={msg.id} // Use unique id, not index!
            className={`message-wrapper ${
              msg.type === "user" ? "message-user" : "message-bot"
            }`}
          >
            <div
              className={`message-bubble ${
                msg.type === "user" ? "bubble-user" : "bubble-bot"
              }`}
            >
              <p className="message-text">{msg.text}</p>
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