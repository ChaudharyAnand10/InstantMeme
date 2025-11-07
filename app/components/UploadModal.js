import { useState } from "react";

export default function UploadModal({ toggleUpload }) {
  const [imageUrl, setImageUrl] = useState("");
  const [cid, setCid] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ✅ handle submit
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setCid("");
    setLoading(true);

    try {
      // call your backend endpoint
    const res = await fetch("http://localhost:4000/upload-to-pinata", {
       method: "POST",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify({ imageUrl }),
    });


      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setCid(data.cid); // set CID to state (to display)
    } catch (err) {
      console.log("Upload error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="list" style={styles.modal}>
      <h2>Upload Image to IPFS</h2>

      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          type="text"
          name="imageUrl"
          placeholder="Enter image URL or path"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          style={styles.input}
          required
        />
        <input
          type="submit"
          value={loading ? "Uploading..." : "[ Upload ]"}
          disabled={loading}
          style={styles.uploadBtn}
        />
      </form>

      {/* 🟢 CID display section */}
      {cid && (
        <p style={styles.cidText}>
          ✅ Uploaded successfully! <br />
          <b>CID:</b> {cid}
          <br />
          <a
            href={`https://ipfs.io/ipfs/${cid}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            View on IPFS
          </a>
        </p>
      )}

      {error && <p style={styles.error}>⚠️ {error}</p>}

      <button onClick={toggleUpload} style={styles.cancelBtn}>
        [ Cancel ]
      </button>
    </div>
  );
}

// 🧭 inline styles for simplicity
const styles = {
  modal: {
    background: "#111",
    padding: "20px",
    borderRadius: "12px",
    width: "400px",
    color: "#fff",
    textAlign: "center",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    marginTop: "10px",
  },
  input: {
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #555",
    background: "#222",
    color: "#fff",
  },
  uploadBtn: {
    background: "#0a84ff",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    padding: "10px",
    cursor: "pointer",
  },
  cancelBtn: {
    marginTop: "15px",
    background: "transparent",
    border: "1px solid #777",
    color: "#fff",
    borderRadius: "8px",
    padding: "8px 16px",
    cursor: "pointer",
  },
  cidText: {
    marginTop: "15px",
    color: "#0f0",
    wordBreak: "break-all",
  },
  error: {
    marginTop: "10px",
    color: "#f33",
  },
};
