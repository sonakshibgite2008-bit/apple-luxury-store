/* =====================================================
   APPLE AI CHATBOT
===================================================== */


/* =====================================================
   TOGGLE CHATBOT
===================================================== */

function toggleChatbot() {

    const chatbot =
        document.getElementById("chatbot-window");

    if (!chatbot) {

        console.error(
            "Chatbot window not found!"
        );

        return;

    }


    chatbot.classList.toggle(
        "chatbot-open"
    );



    /* Focus input when opened */

    if (
        chatbot.classList.contains(
            "chatbot-open"
        )
    ) {

        setTimeout(() => {

            const input =
                document.getElementById(
                    "chatbot-input"
                );

            if (input) {

                input.focus();

            }

        }, 300);

    }

}


/* =====================================================
   SEND CHAT MESSAGE
===================================================== */

async function sendChatMessage() {

    const input =
        document.getElementById(
            "chatbot-input"
        );


    const messages =
        document.getElementById(
            "chatbot-messages"
        );


    if (!input || !messages) {

        console.error(
            "Chatbot elements not found!"
        );

        return;

    }


    const message =
        input.value.trim();


    if (!message) {

        return;

    }


    /* USER MESSAGE */

    messages.innerHTML += `

        <div class="user-message">

            ${escapeHtml(message)}

        </div>

    `;


    input.value = "";


    /* SCROLL DOWN */

    messages.scrollTop =
        messages.scrollHeight;


    /* TYPING */

    messages.innerHTML += `

        <div
            class="bot-message typing"
            id="typing-message"
        >
            Thinking...
        </div>

    `;


    messages.scrollTop =
        messages.scrollHeight;


    try {


        const response =
            await fetch(
                "/api/chat",
                {

                    method:
                        "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body:
                        JSON.stringify({

                            message:
                                message

                        })

                }
            );


        const data =
            await response.json();


        /* REMOVE TYPING */

        const typing =
            document.getElementById(
                "typing-message"
            );


        if (typing) {

            typing.remove();

        }


        /* AI RESPONSE */

        const reply =
            data.reply ||
            "Sorry, I couldn't understand that.";


        messages.innerHTML += `

            <div class="bot-message">

                ${escapeHtml(reply)}

            </div>

        `;


        messages.scrollTop =
            messages.scrollHeight;


    }

    catch (error) {


        console.error(
            "Chatbot Error:",
            error
        );


        const typing =
            document.getElementById(
                "typing-message"
            );


        if (typing) {

            typing.remove();

        }


        messages.innerHTML += `

            <div class="bot-message">

                Sorry, I'm unable to connect
                to the AI assistant right now.

            </div>

        `;


    }

}


/* =====================================================
   ESCAPE HTML
===================================================== */

function escapeHtml(
    text
) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        text;


    return div.innerHTML;

}
function newChat() {
    const messages = document.getElementById("chatbot-messages");

    if (!messages) return;

    messages.innerHTML = `
        <div class="bot-message">
            Hi! 👋 I'm your Apple AI Assistant.
            <br><br>
            Ask me about any Apple product, compare two products,
            or tell me what you're looking for.
        </div>
    `;

    const input = document.getElementById("chatbot-input");

    if (input) {
        input.value = "";
        input.focus();
    }
}