import * as React from "react"
import { useEffect } from "react"

export function FramerForm() {
    const [name, setName] = React.useState("")
    const [email, setEmail] = React.useState("")
    const [message, setMessage] = React.useState("")
    const [status, setStatus] = React.useState("")

    // Load the reCAPTCHA script
    useEffect(() => {
        const script = document.createElement("script")
        script.src = "https://www.google.com/recaptcha/api.js"
        script.async = true
        script.defer = true
        document.body.appendChild(script)
    }, [])

    const handleSubmit = async (e) => {
        e.preventDefault()

        // Honeypot spam check
        if (document.getElementById("_gotcha")?.value) {
            setStatus("Spam detected. Submission blocked.")
            return
        }

        // Check reCAPTCHA
        const recaptchaResponse = grecaptcha.getResponse()
        if (!recaptchaResponse) {
            setStatus("Please complete the reCAPTCHA.")
            return
        }

        // Prepare URL-encoded form data
        const formData = new URLSearchParams()
        formData.append("name", name)
        formData.append("email", email)
        formData.append("message", message)
        formData.append(
            "_gotcha",
            document.getElementById("_gotcha")?.value || ""
        )
        formData.append("g-recaptcha-response", recaptchaResponse)

        try {
            const res = await fetch("YOUR END POINT", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: formData.toString(),
            })

            if (res.ok) {
                setStatus("Message sent successfully!")
                setName("")
                setEmail("")
                setMessage("")
                grecaptcha.reset() // Reset reCAPTCHA
            } else {
                setStatus("Error sending message.")
            }
        } catch (err) {
            console.error(err)
            setStatus("Network error.")
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                width: "100%",
                maxWidth: "400px",
                margin: "0 auto",
                padding: "20px",
                border: "1px solid #ddd",
                borderRadius: "8px",
                boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
            }}
        >
            <input
                type="text"
                placeholder="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                style={{
                    padding: "10px",
                    borderRadius: "4px",
                    border: "1px solid #ccc",
                }}
            />
            <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{
                    padding: "10px",
                    borderRadius: "4px",
                    border: "1px solid #ccc",
                }}
            />
            <textarea
                placeholder="Message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                rows={5}
                style={{
                    padding: "10px",
                    borderRadius: "4px",
                    border: "1px solid #ccc",
                    resize: "vertical",
                }}
            />
            {/* Honeypot hidden field */}
            <input
                type="text"
                id="_gotcha"
                name="_gotcha"
                style={{ display: "none" }}
            />
            {/* reCAPTCHA */}
            <div
                className="g-recaptcha"
                data-sitekey="YOUR RECAPTCHA SITEKEY"
            ></div>
            <button
                type="submit"
                style={{
                    padding: "12px",
                    borderRadius: "4px",
                    border: "none",
                    backgroundColor: "#0070f3",
                    color: "#fff",
                    fontWeight: "bold",
                    cursor: "pointer",
                }}
            >
                Send
            </button>
            {status && (
                <p
                    style={{
                        marginTop: "10px",
                        color: status.includes("successfully")
                            ? "green"
                            : "red",
                    }}
                >
                    {status}
                </p>
            )}
        </form>
    )
}
