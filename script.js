const correctCode = "zehraibaan"; // code to access chat
const loginBox = document.getElementById("loginBox");
const chatBox = document.getElementById("chatBox");
const messagesDiv = document.getElementById("messages");
const errorMsg = document.getElementById("errorMsg");

let currentReplyTarget = null; // store reply container
let replyingToText = null; // store replied message text

function checkCode() {
  const entered = document.getElementById("accessCode").value;
  if (entered === correctCode) {
    loginBox.style.display = "none";
    chatBox.style.display = "block";
  } else {
    errorMsg.style.display = "block";
  }
}

/// Send a new message
function sendMessage(replyContainer = null, replyingTo = null) {
  const input = document.getElementById("messageInput");
  let text = input.value.trim();
  if (text === "") return;

  const msgDiv = document.createElement("div");
  msgDiv.className = "message";

  // Timestamp
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // If replying to a message
  let replyHtml = "";
  if (replyingTo) {
    replyHtml = `<div class="replying-to">Replying to: "${replyingTo}"</div>`;
  }

  msgDiv.innerHTML = `
    ${replyHtml}
    <p>${text}</p>
    <div class="timestamp">${time}</div>
    <div class="buttons">
      <button class="seen-btn" onclick="markSeen(this)">Seen</button>
      <button class="delete-btn" onclick="deleteMessage(this)">Delete</button>
      <button class="reply-btn" onclick="replyMessage(this)">Reply</button>
      <button onclick="toggleReplies(this)">0 Replies</button>
    </div>
    <div class="replies" style="display:none;"></div>
  `;

  if (replyContainer) {
    // Insert reply on top inside replies
    replyContainer.insertBefore(msgDiv, replyContainer.firstChild);
    updateReplyCount(replyContainer.closest(".message")); 
  } else {
    // Insert new message on top
    messagesDiv.insertBefore(msgDiv, messagesDiv.firstChild);
  }

  input.value = "";
  clearReplyIndicator();
}

function replyMessage(btn) {
  const msgDiv = btn.closest(".message");
  const repliesDiv = msgDiv.querySelector(".replies");
  const originalText = msgDiv.querySelector("p").textContent;

  currentReplyTarget = repliesDiv;
  replyingToText = originalText;

  showReplyIndicator(originalText);

  const input = document.getElementById("messageInput");
  input.focus();
}

function toggleReplies(btn) {
  const repliesDiv = btn.closest(".message").querySelector(".replies");
  repliesDiv.style.display = repliesDiv.style.display === "block" ? "none" : "block";
}

function updateReplyCount(msgDiv) {
  const replyCount = msgDiv.querySelector(".replies").children.length;
  const btn = msgDiv.querySelector(".buttons button:last-child");
  btn.textContent = replyCount + " Replies";
}

function markSeen(btn) {
  btn.closest(".message").classList.add("seen");
}

function deleteMessage(btn) {
  btn.closest(".message").remove();
}

// Show indicator above input box
function showReplyIndicator(originalText) {
  let indicator = document.getElementById("replyIndicator");
  if (!indicator) {
    indicator = document.createElement("div");
    indicator.id = "replyIndicator";
    indicator.className = "replying-to";
    document.querySelector(".inputBox").insertBefore(indicator, document.getElementById("messageInput"));
  }
  indicator.innerHTML = `Replying to: "${originalText}" <button onclick="clearReplyIndicator()">✖</button>`;
}

// Clear reply state
function clearReplyIndicator() {
  const indicator = document.getElementById("replyIndicator");
  if (indicator) indicator.remove();
  currentReplyTarget = null;
  replyingToText = null;
}

// Override sendMessage to check reply state
document.querySelector(".inputBox button").onclick = function() {
  if (currentReplyTarget) {
    sendMessage(currentReplyTarget, replyingToText);
  } else {
    sendMessage();
  }
};

// ✅ Press Enter to send
document.getElementById("messageInput").addEventListener("keypress", function(e) {
  if (e.key === "Enter") {
    e.preventDefault(); // prevent new line
    document.querySelector(".inputBox button").click(); // trigger send button
  }
});
