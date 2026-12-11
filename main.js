const SUPABASE_URL = "https://khsfirfjvdsrnbwdxuwz.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imtoc2ZpcmZqdmRzcm5id2R4dXd6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUxNTY3MzYsImV4cCI6MjExMDczMjczNn0.U6C2duEwXgIPT367-_LuBCnoljmZqa6RUzhy9gUK0TE";
const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
);
const themeIcon = document.getElementById("theme-icon");
const contactForm = document.getElementById("contact-form");
const alertBox = document.getElementById("contact-alert");
const submitBtn = document.getElementById("submit-btn");

// Dark Mode Toggle
themeIcon.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");

  if (document.body.classList.contains("dark-mode")) {
    themeIcon.classList.remove("fa-moon");
    themeIcon.classList.add("fa-sun");
  } else {
    themeIcon.classList.remove("fa-sun");
    themeIcon.classList.add("fa-moon");
  }
});

// Submit Form

function showAlert(text, type = "success") {
  alertBox.style.display = "block";
  alertBox.className = `contact-alert ${type}`;
  alertBox.textContent = text;
}

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const message = document.getElementById("message").value.trim();

  submitBtn.disabled = true;
  submitBtn.textContent = "Sending...";

  try {
    const { error } = await supabaseClient.from("messages").insert([
      {
        name,
        email,
        phone,
        message,
      },
    ]);

    if (error) {
      throw error;
    }

    showAlert("Message sent successfully!", "success");
  } catch (error) {
    console.error("Error sending message:", error);
    showAlert("Failed to send message. Please try again.", "error");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Send Message";
  }

  contactForm.reset();
});

// Fetch and Display Messages
async function loadMessages() {
  const container = document.getElementById("message-list");
  if (!container) return;

  try {
    const { data, error } = await supabaseClient
      .from("messages")
      .select("name, message, created_at")
      .order("created_at", { ascending: false })
      .limit(5);

    if (error) {
      throw error;
    }

    if (!data || data.length === 0) {
      container.innerHTML = "<p class='empty-text'>No messages yet.</p>";
      return;
    }

    container.innerHTML = data
      .map(
        (msg) => `
          <div class="message-card">
          <div class="message-header">
          <strong> ${escapeHtml(msg.name)}:</strong>
            <p>${escapeHtml(msg.message)}</p>  
            </div>
          </div>
        `,
      )
      .join("");
  } catch (error) {
    console.error("Error loading messages:", error);
    container.innerHTML = "<p>Failed to load messages.</p>";
  }
}

function escapeHtml(unsafe) {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Load messages on page load
document.addEventListener("DOMContentLoaded", loadMessages);

// Menu Button Toggle
const menuBtn = document.querySelector(".menu-btn");
const navList = document.querySelector(".nav-list");

if (menuBtn && navList) {
  menuBtn.addEventListener("click", () => {
    navList.classList.toggle("open");
    const icon = menuBtn.querySelector("i");
    if (icon) {
      icon.classList.toggle("fa-bars");
      icon.classList.toggle("fa-xmark");
    }
  });

  navList.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navList.classList.remove("open");
      const icon = menuBtn.querySelector("i");
      if (icon) {
        icon.classList.add("fa-bars");
        icon.classList.remove("fa-xmark");
      }
    });
  });
}
