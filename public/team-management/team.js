
document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // 1. GET HTML ELEMENTS
    // ==========================================

    const teamContainer = document.querySelector(".team-container");
    const requestList = document.getElementById("requestList");
    const noRequests = document.getElementById("noRequests");

    const createTeamBtn = document.getElementById("createTeamBtn");
    const createForm = document.getElementById("createForm");
    const closeRegistration = document.getElementById("closeRegistration");
    const submitTeam = document.getElementById("submitTeam");

    const hackathonSelect = document.getElementById("hackathonSelect");
    const teamSizeOptions = document.getElementById("teamSizeOptions");
    const membersContainer = document.getElementById("membersContainer");

    const publishHackathonBtn = document.getElementById("publishHackathonBtn");
    const publishForm = document.getElementById("publishForm");
    const saveHackathonBtn = document.getElementById("saveHackathonBtn");
    const cancelHackathonBtn = document.getElementById("cancelHackathonBtn");
    const hackathonContainer = document.getElementById("hackathonContainer");

    const searchHackathon = document.getElementById("searchHackathon");
    const filterHackathon = document.getElementById("filterHackathon");
    const upcomingHackathonList = document.getElementById("upcomingHackathonList");

    const detailsModal = document.getElementById("detailsModal");
    const closeDetailsModal = document.getElementById("closeDetailsModal");

    let selectedTeamSize = 0;
    let editingHackathonCard = null;

    // ==========================================
    // 2. LOCAL STORAGE
    // ==========================================

    function saveTeams() {
        localStorage.setItem("campusTeams", teamContainer.innerHTML);
    }

    function saveRequests() {
        localStorage.setItem("teamJoinRequests", JSON.stringify(requests));
    }

    function saveHackathons() {
        localStorage.setItem("campusHackathons", hackathonContainer.innerHTML);
    }

    let requests = [];

    try {
        requests = JSON.parse(localStorage.getItem("teamJoinRequests")) || [];

        if (!Array.isArray(requests)) {
            requests = [];
        }
    } catch (error) {
        requests = [];
    }

    // ==========================================
    // 3. COMMON VALIDATION FUNCTIONS
    // ==========================================

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function isValidIndianMobile(phone) {
        return /^[6-9]\d{9}$/.test(phone);
    }

    // ==========================================
    // 4. TEAM CARD FUNCTIONS
    // ==========================================

    function getTeamMembers(card) {
        return card.querySelectorAll(".members .member-item").length;
    }

    function updateTeamAvailability(card) {

        const currentCount = getTeamMembers(card);
        const maxSize = Number(card.dataset.maxSize) || currentCount;
        const available = Math.max(0, maxSize - currentCount);

        const positionText = card.querySelector(".available-positions");
        const status = card.querySelector(".team-status");
        const joinButton = card.querySelector(".join-request-btn");
        const countText = card.querySelector(".current-members");

        card.dataset.currentCount = currentCount;

        if (positionText) {
            positionText.textContent =
                available + " Position" + (available === 1 ? "" : "s") + " Available";
        }

        if (countText) {
            countText.textContent =
                "Current Members: " + currentCount + "/" + maxSize;
        }

        if (status) {
            status.textContent = available > 0 ? "Open for Members" : "Team Full";
            status.classList.toggle("full", available === 0);
        }

        if (joinButton) {
            joinButton.disabled = available === 0;
            joinButton.textContent =
                available > 0 ? "Request to Join" : "Team Full";
        }
    }

    function prepareTeamCards() {

        const cards = teamContainer.querySelectorAll(".team-card");

        cards.forEach(function (card) {

            if (!card.dataset.teamId) {
                card.dataset.teamId =
                    "team-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
            }

            if (!card.dataset.maxSize) {
                card.dataset.maxSize = "5";
            }

            if (!card.querySelector(".members")) {
                const members = document.createElement("div");
                members.className = "members";
                members.innerHTML = "<h4>Team Members</h4>";
                card.appendChild(members);
            }

            if (!card.querySelector(".available-positions")) {
                const positions = document.createElement("p");
                positions.className = "available-positions";
                card.appendChild(positions);
            }

            if (!card.querySelector(".current-members")) {
                const count = document.createElement("p");
                count.className = "current-members";
                card.appendChild(count);
            }

            if (!card.querySelector(".team-status")) {

                const status = document.createElement("span");
                status.className = "team-status";
                status.textContent = "Open for Members";

                const top = card.querySelector(".team-card-top");

                if (top) {
                    top.appendChild(status);
                }
            }

            if (!card.querySelector(".join-request-btn")) {

                const actions = card.querySelector(".team-actions") ||
                    document.createElement("div");

                actions.className = "team-actions";

                const joinButton = document.createElement("button");
                joinButton.className = "join-request-btn primary-btn";
                joinButton.textContent = "Request to Join";

                actions.appendChild(joinButton);

                if (!actions.parentElement) {
                    card.appendChild(actions);
                }
            }

            if (!card.querySelector(".team-delete-btn")) {

                const actions = card.querySelector(".team-actions");

                const deleteButton = document.createElement("button");
                deleteButton.className = "team-delete-btn delete-btn";
                deleteButton.textContent = "Delete Team";

                actions.appendChild(deleteButton);
            }

            updateTeamAvailability(card);
        });
    }

    function getTeamName(card) {
        return card.querySelector("h3")?.textContent.trim() || "Unnamed Team";
    }

    // ==========================================
    // 5. LOAD SAVED TEAMS
    // ==========================================

    const savedTeams = localStorage.getItem("campusTeams");

    if (savedTeams !== null) {
        teamContainer.innerHTML = savedTeams;
    }

    prepareTeamCards();
    saveTeams();

    // ==========================================
    // 6. REGISTRATION FORM
    // ==========================================

    createTeamBtn.addEventListener("click", function () {
        createForm.classList.remove("hidden");
        createForm.scrollIntoView({ behavior: "smooth" });
    });

    closeRegistration.addEventListener("click", function () {
        createForm.classList.add("hidden");
    });

    // ==========================================
    // 7. HACKATHON SIZE OPTIONS
    // ==========================================

    function getTeamSizeRange(card) {

        const sizeText = Array.from(card.querySelectorAll("p"))
            .map(p => p.textContent)
            .find(text => text.includes("Team Size:"));

        if (!sizeText) {
            return { min: 2, max: 5 };
        }

        const match = sizeText.match(/(\d+)\s*-\s*(\d+)/);

        if (!match) {
            return { min: 2, max: 5 };
        }

        return {
            min: Number(match[1]),
            max: Number(match[2])
        };
    }

    function loadHackathonOptions() {

        const previousValue = hackathonSelect.value;

        hackathonSelect.innerHTML =
            '<option value="">Choose a hackathon</option>';

        hackathonContainer.querySelectorAll(".hackathon-card")
            .forEach(function (card) {

                const option = document.createElement("option");

                option.value = card.querySelector("h3").textContent.trim();

                const range = getTeamSizeRange(card);

                option.dataset.minTeamSize = range.min;
                option.dataset.maxTeamSize = range.max;

                option.textContent = option.value;

                hackathonSelect.appendChild(option);
            });

        if (previousValue) {
            hackathonSelect.value = previousValue;
        }
    }

    hackathonSelect.addEventListener("change", function () {

        teamSizeOptions.innerHTML = "";
        membersContainer.innerHTML = "";
        selectedTeamSize = 0;

        const option = hackathonSelect.selectedOptions[0];

        if (!option || !option.value) {
            teamSizeOptions.innerHTML = "<p>Select a hackathon first.</p>";
            return;
        }

        const min = Number(option.dataset.minTeamSize);
        const max = Number(option.dataset.maxTeamSize);

        for (let size = min; size <= max; size++) {

            const button = document.createElement("button");

            button.type = "button";
            button.className = "team-size-btn";
            button.textContent = size + " Members";

            button.addEventListener("click", function () {

                selectedTeamSize = size;

                teamSizeOptions.querySelectorAll("button")
                    .forEach(function (btn) {
                        btn.classList.remove("selected");
                    });

                button.classList.add("selected");

                createMemberForms(selectedTeamSize - 1);
            });

            teamSizeOptions.appendChild(button);
        }
    });

    // ==========================================
    // 8. AUTOMATIC MEMBER FORM CREATION
    // ==========================================

    function createMemberForms(numberOfMembers) {

        membersContainer.innerHTML = "";

        for (let i = 0; i < numberOfMembers; i++) {
            createMemberCard(i + 1);
        }
    }

    function createMemberCard(memberNumber) {

        const card = document.createElement("div");

        card.className = "member-form-card";

        card.innerHTML = `
            <h4>Member ${memberNumber} (Optional)</h4>

            <div class="form-group">
                <label>Member Name</label>
                <input type="text" class="member-name"
                    placeholder="Enter member name">
            </div>

            <div class="form-group">
                <label>Member Email</label>
                <input type="email" class="member-email"
                    placeholder="Enter member email">
            </div>

            <div class="form-group">
                <label>Member College</label>
                <input type="text" class="member-college"
                    placeholder="Enter college">
            </div>
        `;

        membersContainer.appendChild(card);
    }

    // ==========================================
    // 9. REGISTER A NEW TEAM
    // ==========================================

    submitTeam.addEventListener("click", function () {

        const hackathon = hackathonSelect.value;

        const title = document.getElementById("projectTitle").value.trim();
        const description = document.getElementById("projectDescription").value.trim();
        const skills = document.getElementById("skills").value.trim();

        const leader = document.getElementById("teamLeader").value.trim();
        const leaderEmail = document.getElementById("leaderEmail").value.trim();
        const leaderPhone = document.getElementById("leaderPhone").value.trim();
        const leaderCollege = document.getElementById("leaderCollege").value.trim();

        const option = hackathonSelect.selectedOptions[0];

        const minTeamSize = option ? Number(option.dataset.minTeamSize) : 0;
        const maxTeamSize = option ? Number(option.dataset.maxTeamSize) : 0;

        if (!hackathon || !title || !description || !skills ||
            !leader || !leaderEmail || !leaderPhone || !leaderCollege) {

            alert("Please fill all required team and leader details.");
            return;
        }

        if (!selectedTeamSize) {
            alert("Please select your team size.");
            return;
        }

        if (selectedTeamSize < minTeamSize ||
            selectedTeamSize > maxTeamSize) {

            alert("Please select a valid team size for this hackathon.");
            return;
        }

        if (!isValidEmail(leaderEmail)) {
            alert("Please enter a valid team leader email address.");
            return;
        }

        if (!isValidIndianMobile(leaderPhone)) {
            alert("Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.");
            return;
        }

        const memberCards =
            membersContainer.querySelectorAll(".member-form-card");

        const memberData = [];

        for (const card of memberCards) {

            const name = card.querySelector(".member-name").value.trim();
            const email = card.querySelector(".member-email").value.trim();
            const college = card.querySelector(".member-college").value.trim();

            if (!name && !email && !college) {
                continue;
            }

            if (!name || !email || !college) {
                alert("Please complete all details for each member you enter.");
                return;
            }

            if (!isValidEmail(email)) {
                alert("Please enter a valid member email address.");
                return;
            }

            memberData.push({
                name: name,
                email: email,
                college: college
            });
        }

        if (memberData.length + 1 > selectedTeamSize) {
            alert("The number of members exceeds the selected team size.");
            return;
        }

        const teamId = "team-" + Date.now();

        const card = document.createElement("article");

        card.className = "team-card registered-team-card";
        card.dataset.teamId = teamId;
        card.dataset.maxSize = selectedTeamSize;

        let membersHTML = `
            <div class="member-item">
                ${escapeHTML(leader)}
                <span>Team Leader</span>
            </div>
        `;

        memberData.forEach(function (member) {

            membersHTML += `
                <div class="member-item">
                    ${escapeHTML(member.name)}
                    <span>${escapeHTML(member.email)} | ${escapeHTML(member.college)}</span>
                </div>
            `;
        });

        card.innerHTML = `
            <div class="team-card-top">
                <span class="team-badge">Student Team</span>
                <span class="team-status">Open for Members</span>
            </div>

            <h3>${escapeHTML(title)}</h3>

            <p class="team-description">
                ${escapeHTML(description)}
            </p>

            <p><strong>Hackathon:</strong> ${escapeHTML(hackathon)}</p>
            <p><strong>Team Leader:</strong> ${escapeHTML(leader)}</p>
            <p><strong>Leader Email:</strong> ${escapeHTML(leaderEmail)}</p>
            <p><strong>Phone:</strong> ${escapeHTML(leaderPhone)}</p>
            <p><strong>College:</strong> ${escapeHTML(leaderCollege)}</p>
            <p><strong>Skills:</strong> ${escapeHTML(skills)}</p>
            <p><strong>Team Size:</strong> ${selectedTeamSize}</p>

            <div class="members">
                <h4>Team Members</h4>
                ${membersHTML}
            </div>

            <p class="current-members"></p>
            <p class="available-positions"></p>

            <div class="team-actions">
                <button class="join-request-btn primary-btn">
                    Request to Join
                </button>

                <button class="team-delete-btn delete-btn">
                    Delete Team
                </button>
            </div>
        `;

        teamContainer.appendChild(card);

        updateTeamAvailability(card);
        saveTeams();

        createForm.classList.add("hidden");

        alert(
            "Your team has been registered successfully! " +
            (selectedTeamSize - memberData.length - 1) +
            " position(s) are available."
        );

        resetRegistrationForm();
    });

    // ==========================================
    // 10. RESET REGISTRATION FORM
    // ==========================================

    function resetRegistrationForm() {

        document.getElementById("projectTitle").value = "";
        document.getElementById("projectDescription").value = "";
        document.getElementById("skills").value = "";

        document.getElementById("teamLeader").value = "";
        document.getElementById("leaderEmail").value = "";
        document.getElementById("leaderPhone").value = "";
        document.getElementById("leaderCollege").value = "";

        hackathonSelect.value = "";

        teamSizeOptions.innerHTML = "<p>Select a hackathon first.</p>";
        membersContainer.innerHTML = "";

        selectedTeamSize = 0;
    }

    // ==========================================
    // 11. ESCAPE HTML
    // ==========================================

    function escapeHTML(value) {

        return String(value).replace(/[&<>"']/g, function (character) {

            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[character];
        });
    }

    // ==========================================
    // 12. REQUEST TO JOIN A TEAM
    // ==========================================

    teamContainer.addEventListener("click", function (event) {

        const joinButton = event.target.closest(".join-request-btn");

        if (joinButton) {

            const card = joinButton.closest(".team-card");

            if (!card) return;

            updateTeamAvailability(card);

            if (getTeamMembers(card) >= Number(card.dataset.maxSize)) {
                alert("This team is already full.");
                return;
            }

            const studentName = prompt("Enter your name:");

            if (studentName === null || !studentName.trim()) {
                return;
            }

            const studentEmail = prompt("Enter your email address:");

            if (studentEmail === null || !studentEmail.trim()) {
                alert("Email address is required.");
                return;
            }

            const cleanedEmail = studentEmail.trim().toLowerCase();

            if (!isValidEmail(cleanedEmail)) {
                alert("Please enter a valid email address.");
                return;
            }

            const studentCollege = prompt("Enter your college:");

            if (studentCollege === null || !studentCollege.trim()) {
                alert("College name is required.");
                return;
            }

            const cleanedName = studentName.trim();

            // CHECK WHETHER THE STUDENT IS ALREADY A TEAM MEMBER.

            const alreadyMember = Array.from(
                card.querySelectorAll(".members .member-item")
            ).some(function (member) {

                const details = member.querySelector("span");

                if (!details) return false;

                const memberEmail = details.textContent
                    .split("|")[0]
                    .trim()
                    .toLowerCase();

                return memberEmail === cleanedEmail;
            });

            // CHECK WHETHER THE STUDENT IS THE TEAM LEADER.

            const leaderEmailParagraph = Array.from(
                card.querySelectorAll("p")
            ).find(function (paragraph) {

                return paragraph.textContent
                    .trim()
                    .toLowerCase()
                    .startsWith("leader email:");
            });

            const leaderEmail = leaderEmailParagraph
                ? leaderEmailParagraph.textContent
                    .replace(/leader email:/i, "")
                    .trim()
                    .toLowerCase()
                : "";

            if (alreadyMember || leaderEmail === cleanedEmail) {
                alert("You are already a member of this team.");
                return;
            }

            // PREVENT DUPLICATE PENDING REQUESTS.

            const duplicate = requests.some(function (request) {

                if (request.teamId !== card.dataset.teamId) {
                    return false;
                }

                const existingEmail = (request.email || "")
                    .trim()
                    .toLowerCase();

                const existingName = (request.studentName || "")
                    .trim()
                    .toLowerCase();

                return (
                    (existingEmail && existingEmail === cleanedEmail) ||
                    (!existingEmail && existingName === cleanedName.toLowerCase())
                );
            });

            if (duplicate) {
                alert("You have already requested to join this team.");
                return;
            }

            requests.push({
                id: "request-" + Date.now(),
                teamId: card.dataset.teamId,
                studentName: cleanedName,
                email: cleanedEmail,
                college: studentCollege.trim()
            });

            saveRequests();
            renderRequests();

            alert("Your collaboration request has been sent!");

            return;
        }

        // DELETE TEAM

        const deleteButton = event.target.closest(".team-delete-btn");

        if (deleteButton) {

            const card = deleteButton.closest(".team-card");

            if (!card) return;

            if (confirm("Are you sure you want to delete this team?")) {

                const teamId = card.dataset.teamId;

                card.remove();

                requests = requests.filter(function (request) {
                    return request.teamId !== teamId;
                });

                saveTeams();
                saveRequests();
                renderRequests();
            }
        }
    });

    // ==========================================
    // 13. DISPLAY COLLABORATION REQUESTS
    // ==========================================

    function renderRequests() {

        requestList.innerHTML = "";

        if (requests.length === 0) {
            noRequests.classList.remove("hidden");
            return;
        }

        noRequests.classList.add("hidden");

        requests.forEach(function (request) {

            const teamCard = Array.from(
                teamContainer.querySelectorAll(".team-card")
            ).find(card => card.dataset.teamId === request.teamId);

            if (!teamCard) return;

            const requestCard = document.createElement("div");

            requestCard.className = "request-card";
            requestCard.dataset.requestId = request.id;

            requestCard.innerHTML = `
                <h3>${escapeHTML(request.studentName)}</h3>

                <p>
                    <strong>Requested Team:</strong>
                    ${escapeHTML(getTeamName(teamCard))}
                </p>

                <p>
                    <strong>Email:</strong>
                    ${escapeHTML(request.email || "Not provided")}
                </p>

                <p>
                    <strong>College:</strong>
                    ${escapeHTML(request.college || "Not provided")}
                </p>

                <div class="request-actions">
                    <button class="accept-request-btn primary-btn">
                        Accept
                    </button>

                    <button class="reject-request-btn delete-btn">
                        Reject
                    </button>
                </div>
            `;

            requestList.appendChild(requestCard);
        });

        if (requestList.children.length === 0) {
            noRequests.classList.remove("hidden");
        }
    }

    // ==========================================
    // 14. ACCEPT OR REJECT REQUESTS
    // ==========================================

    requestList.addEventListener("click", function (event) {

        const requestCard = event.target.closest(".request-card");

        if (!requestCard) return;

        const requestId = requestCard.dataset.requestId;

        const request = requests.find(item => item.id === requestId);

        if (!request) return;

        // ACCEPT REQUEST

        if (event.target.closest(".accept-request-btn")) {

            const teamCard = Array.from(
                teamContainer.querySelectorAll(".team-card")
            ).find(card => card.dataset.teamId === request.teamId);

            if (!teamCard) {
                alert("The requested team no longer exists.");
                return;
            }

            updateTeamAvailability(teamCard);

            const currentCount = getTeamMembers(teamCard);
            const maxSize = Number(teamCard.dataset.maxSize);

            if (currentCount >= maxSize) {
                alert("This team is full. The request cannot be accepted.");
                return;
            }

            // ADD ACCEPTED MEMBER WITH NAME, EMAIL AND COLLEGE.

            const member = document.createElement("div");
            member.className = "member-item";

            const memberName = document.createElement("strong");
            memberName.textContent = request.studentName;

            const memberDetails = document.createElement("span");

            const email = request.email || "Email not provided";
            const college = request.college || "College not provided";

            memberDetails.textContent = email + " | " + college;

            member.appendChild(memberName);
            member.appendChild(memberDetails);

            teamCard.querySelector(".members").appendChild(member);

            updateTeamAvailability(teamCard);
            saveTeams();

            requests = requests.filter(item => item.id !== requestId);

            saveRequests();
            renderRequests();

            alert(
                request.studentName + " has been added to " +
                getTeamName(teamCard) + "."
            );

            return;
        }

        // REJECT REQUEST

        if (event.target.closest(".reject-request-btn")) {

            requests = requests.filter(item => item.id !== requestId);

            saveRequests();
            renderRequests();

            alert("Collaboration request rejected.");
        }
    });

    // ==========================================
    // 15. PUBLISH HACKATHON
    // ==========================================

    publishHackathonBtn.addEventListener("click", function () {

        editingHackathonCard = null;

        clearHackathonForm();

        publishForm.classList.remove("hidden");
        publishForm.scrollIntoView({ behavior: "smooth" });
    });

    cancelHackathonBtn.addEventListener("click", function () {

        publishForm.classList.add("hidden");

        editingHackathonCard = null;
    });

    function clearHackathonForm() {

        document.getElementById("hackathonName").value = "";
        document.getElementById("hackathonCategory").value = "";
        document.getElementById("hackathonDescription").value = "";
        document.getElementById("hackathonDate").value = "";
        document.getElementById("registrationDeadline").value = "";

        document.getElementById("minTeamSize").value = 2;
        document.getElementById("maxTeamSize").value = 5;
    }

    saveHackathonBtn.addEventListener("click", function () {

        const name = document.getElementById("hackathonName").value.trim();
        const category = document.getElementById("hackathonCategory").value;
        const description = document.getElementById("hackathonDescription").value.trim();
        const date = document.getElementById("hackathonDate").value;
        const deadline = document.getElementById("registrationDeadline").value;

        const min = Number(document.getElementById("minTeamSize").value);
        const max = Number(document.getElementById("maxTeamSize").value);

        if (!name || !category || !description || !date || !deadline) {
            alert("Please fill all hackathon details.");
            return;
        }

        if (new Date(deadline) > new Date(date)) {
            alert("Registration deadline cannot be after the hackathon date.");
            return;
        }

        if (min < 1 || max < min) {
            alert("Please enter a valid team size range.");
            return;
        }

        if (editingHackathonCard) {

            editingHackathonCard.querySelector("h3").textContent = name;

            const paragraphs = editingHackathonCard.querySelectorAll("p");

            paragraphs[0].innerHTML =
                "<strong>Category:</strong> " + escapeHTML(category);

            paragraphs[1].innerHTML =
                "<strong>Date:</strong> " + escapeHTML(date);

            paragraphs[2].innerHTML =
                "<strong>Deadline:</strong> " + escapeHTML(deadline);

            paragraphs[3].innerHTML =
                "<strong>Team Size:</strong> " + min + "-" + max;

            const descriptionElement =
                editingHackathonCard.querySelector(".hackathon-description");

            if (descriptionElement) {
                descriptionElement.textContent = description;
            }

        } else {

            const card = document.createElement("article");

            card.className = "hackathon-card";

            card.innerHTML = `
                <h3>${escapeHTML(name)}</h3>

                <p><strong>Category:</strong> ${escapeHTML(category)}</p>
                <p><strong>Date:</strong> ${escapeHTML(date)}</p>
                <p><strong>Deadline:</strong> ${escapeHTML(deadline)}</p>
                <p><strong>Team Size:</strong> ${min}-${max}</p>

                <p class="hackathon-description">
                    ${escapeHTML(description)}
                </p>

                <div class="hackathon-actions">
                    <button class="view-details-btn secondary-btn">
                        View Details
                    </button>

                    <button class="edit-hackathon-btn secondary-btn">
                        Edit
                    </button>

                    <button class="delete-hackathon-btn delete-btn">
                        Delete
                    </button>
                </div>
            `;

            hackathonContainer.appendChild(card);
        }

        saveHackathons();

        loadHackathonOptions();
        renderUpcomingHackathons();

        publishForm.classList.add("hidden");

        editingHackathonCard = null;

        clearHackathonForm();

        alert("Hackathon saved successfully!");
    });

    // ==========================================
    // 16. HACKATHON CARD ACTIONS
    // ==========================================

    hackathonContainer.addEventListener("click", function (event) {

        const card = event.target.closest(".hackathon-card");

        if (!card) return;

        // DELETE HACKATHON

        if (event.target.closest(".delete-hackathon-btn")) {

            if (confirm("Are you sure you want to delete this hackathon?")) {

                card.remove();

                saveHackathons();

                loadHackathonOptions();
                renderUpcomingHackathons();
            }

            return;
        }

        // EDIT HACKATHON

        if (event.target.closest(".edit-hackathon-btn")) {

            editingHackathonCard = card;

            const paragraphs = card.querySelectorAll("p");

            document.getElementById("hackathonName").value =
                card.querySelector("h3").textContent.trim();

            document.getElementById("hackathonCategory").value =
                paragraphs[0].textContent.replace("Category:", "").trim();

            document.getElementById("hackathonDate").value =
                paragraphs[1].textContent.replace("Date:", "").trim();

            document.getElementById("registrationDeadline").value =
                paragraphs[2].textContent.replace("Deadline:", "").trim();

            const range = getTeamSizeRange(card);

            document.getElementById("minTeamSize").value = range.min;
            document.getElementById("maxTeamSize").value = range.max;

            document.getElementById("hackathonDescription").value =
                card.querySelector(".hackathon-description")?.textContent.trim() || "";

            publishForm.classList.remove("hidden");
            publishForm.scrollIntoView({ behavior: "smooth" });

            return;
        }

        // VIEW DETAILS

        if (event.target.closest(".view-details-btn")) {

            document.getElementById("detailsTitle").textContent =
                card.querySelector("h3").textContent;

            document.getElementById("detailsBody").innerHTML = "";

            card.querySelectorAll("p").forEach(function (paragraph) {

                const copy = document.createElement("p");

                copy.textContent = paragraph.textContent;

                document.getElementById("detailsBody").appendChild(copy);
            });

            detailsModal.classList.remove("hidden");
        }
    });

    closeDetailsModal.addEventListener("click", function () {
        detailsModal.classList.add("hidden");
    });

    detailsModal.addEventListener("click", function (event) {

        if (event.target === detailsModal) {
            detailsModal.classList.add("hidden");
        }
    });

    // ==========================================
    // 17. UPCOMING HACKATHONS
    // ==========================================

    function getRegistrationStatus(card) {

        const deadlineText = card.querySelectorAll("p")[2]?.textContent
            .replace("Deadline:", "").trim();

        if (!deadlineText) {
            return "closed";
        }

        const deadline = new Date(deadlineText + "T23:59:59");

        const today = new Date();

        today.setHours(0, 0, 0, 0);

        return deadline >= today ? "open" : "closed";
    }

    function renderUpcomingHackathons() {

        upcomingHackathonList.innerHTML = "";

        const searchValue = searchHackathon.value.toLowerCase().trim();
        const filterValue = filterHackathon.value;

        const cards = hackathonContainer.querySelectorAll(".hackathon-card");

        cards.forEach(function (card) {

            const name = card.querySelector("h3").textContent;
            const text = card.textContent.toLowerCase();

            const status = getRegistrationStatus(card);

            const matchesSearch = text.includes(searchValue);

            const matchesFilter =
                filterValue === "all" || filterValue === status;

            if (!matchesSearch || !matchesFilter) {
                return;
            }

            const copy = document.createElement("article");

            copy.className = "upcoming-card";

            const title = document.createElement("h3");
            title.textContent = name;

            const paragraphs = card.querySelectorAll("p");

            const category = document.createElement("p");
            category.textContent = paragraphs[0]?.textContent || "";

            const date = document.createElement("p");
            date.textContent = paragraphs[1]?.textContent || "";

            const deadline = document.createElement("p");
            deadline.textContent = paragraphs[2]?.textContent || "";

            const statusBadge = document.createElement("span");

            statusBadge.className = "registration-status " + status;

            statusBadge.textContent = status === "open"
                ? "Registration Open"
                : "Registration Closed";

            copy.append(title, category, date, deadline, statusBadge);

            upcomingHackathonList.appendChild(copy);
        });

        if (upcomingHackathonList.children.length === 0) {

            upcomingHackathonList.innerHTML =
                '<p class="empty-message">No matching hackathons found.</p>';
        }
    }

    searchHackathon.addEventListener("input", renderUpcomingHackathons);
    filterHackathon.addEventListener("change", renderUpcomingHackathons);

    // ==========================================
    // 18. LOAD SAVED HACKATHONS
    // ==========================================

    const savedHackathons = localStorage.getItem("campusHackathons");

    if (savedHackathons !== null) {
        hackathonContainer.innerHTML = savedHackathons;
    }

    // ==========================================
    // 19. INITIAL PAGE SETUP
    // ==========================================

    prepareTeamCards();
    saveTeams();

    loadHackathonOptions();
    renderRequests();
    renderUpcomingHackathons();

});
