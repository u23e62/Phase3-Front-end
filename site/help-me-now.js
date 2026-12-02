document.addEventListener('DOMContentLoaded', () => {
    const button = document.createElement('button');

    button.id = 'help-me-now';
    button.textContent = 'Help Me Now';

    button.style.position = 'fixed';
    button.style.bottom = '30px';
    button.style.right = '30px';
    button.style.backgroundColor = '#5337C0';
    button.style.color = 'white';
    button.style.padding = '15px 25px';
    button.style.border = 'none';
    button.style.borderRadius = '8px';
    button.style.fontSize = '18px';
    button.style.cursor = 'pointer';
    button.style.zIndex = '9999';

    const dialog = document.createElement('dialog');

    dialog.style.cssText = `
        width: 450px;
        max-width: 90%;
        max-height: 85vh;
        padding: 25px;
        margin: auto;
        border: none;
        border-radius: 12px;
        background: #F8FAFC;
        color: #1F2937;
        font-family: Arial, sans-serif;
        box-sizing: border-box;
    `;

    dialog.setAttribute('aria-labelledby', 'help-title');

    dialog.innerHTML = `
        <h2 id="help-title" style="color: #5337C0;">
            Help Me Now
        </h2>

        <p>Find a tutor available for immediate help.</p>
        <p style="font-size: 12px;">
            Prototype - simulated availability
        </p>

        <div style="background: #FFFFFF; border: 1px solid #D1D5DB; color: #1F2937;
            padding: 20px; border-radius: 8px;
            margin: 15px 0;">

            <h3>Priya Okafor</h3>
            <p>CSC 220 - Data Structures</p>
            <p style="color: #15803D;">Available now</p>

            <button class="request-session"
                data-tutor="Priya Okafor"
                style="background: #5337C0; color: white;
                padding: 10px 20px; border-radius: 6px;
                cursor: pointer;">
                Request Session
            </button>
        </div>

        <div style="background: #FFFFFF; border: 1px solid #D1D5DB; color: #1F2937;
            padding: 20px; border-radius: 8px;
            margin: 15px 0;">

            <h3>Maya Chen</h3>
            <p>MATH 226 - Calculus I</p>
            <p style="color: #15803D;">Available now</p>

            <button class="request-session"
                data-tutor="Maya Chen"
                style="background: #5337C0; color: white;
                padding: 10px 20px; border-radius: 6px;
                cursor: pointer;">
                Request Session
            </button>
        </div>

        <button id="close-help"
            style="background: white; color: #1F2937;
            padding: 10px 20px; border-radius: 6px;
            cursor: pointer;">
            Cancel
        </button>
    `;

    button.addEventListener('click', () => {
        dialog.showModal();
    });

    dialog.querySelector('#close-help')
        .addEventListener('click', () => {
            dialog.close();
        });

    const confirmation = document.createElement('dialog');

    confirmation.style.cssText = dialog.style.cssText;
    confirmation.setAttribute('aria-labelledby', 'confirmation-title');

    dialog.querySelectorAll('.request-session').forEach(requestButton => {
        requestButton.addEventListener('click', () => {
            const tutorName = requestButton.dataset.tutor;

            confirmation.innerHTML = `
                <div style="text-align: center;">
                    <h2 id="confirmation-title"
                        style="color: #5337C0;">
                        Session Requested!
                    </h2>

                    <p>You have requested an immediate
                        tutoring session with:</p>

                    <div style="background: #FFFFFF; border: 1px solid #D1D5DB;
                        color: #1F2937; padding: 20px;
                        border-radius: 8px; margin: 20px 0;">

                        <h3>${tutorName}</h3>

                        <p style="color: #15803D;">
                            Waiting for tutor confirmation
                        </p>
                    </div>

                    <p style="font-size: 12px;">
                        Prototype - simulated session request
                    </p>

                    <button id="back-home"
                        style="background: #5337C0;
                        color: white; padding: 12px 25px;
                        border-radius: 8px; cursor: pointer;">
                        Back to Home
                    </button>
                </div>
            `;

            dialog.close();
            confirmation.showModal();

            confirmation.querySelector('#back-home')
                .addEventListener('click', () => {
                    confirmation.close();
                });
        });
    });

    document.body.appendChild(confirmation);
    document.body.appendChild(button);
    document.body.appendChild(dialog);
});
