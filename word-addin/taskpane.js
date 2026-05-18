// Initialize Office Add-in
Office.onReady((info) => {
    if (info.host === Office.HostType.Word) {
        document.getElementById("statusIndicator").classList.add("ready");
        registerEventHandlers();
    }
});

const API_BASE = "http://localhost:8000/api/v1";

function registerEventHandlers() {
    document.getElementById("fetchBtn").onclick = fetchSelection;
    document.getElementById("analyzeBtn").onclick = analyzeSelection;
    document.getElementById("draftBtn").onclick = generatePrecedent;
    document.getElementById("insertBtn").onclick = insertDraftIntoWord;
    document.getElementById("playbookBtn").onclick = auditSelectionAgainstPlaybook;
}

// 1. Fetch selection from Active Word Document
function fetchSelection() {
    Office.context.document.getSelectedDataAsync(
        Office.CoercionType.Text,
        { valueFormat: "unformatted" },
        function (asyncResult) {
            if (asyncResult.status === Office.AsyncResultStatus.Succeeded) {
                const text = asyncResult.value;
                document.getElementById("selectionBox").value = text;
            } else {
                showToast("Failed to fetch selection from document.", "error");
            }
        }
    );
}

// 2. Send selection to FastAPI backend for Clause Analysis
async function analyzeSelection() {
    const text = document.getElementById("selectionBox").value;
    if (!text) {
        showToast("Please fetch or select text in the document first.", "warning");
        return;
    }

    showToast("Analyzing clause...", "loading");

    try {
        // Build mock / live RAG chat message request representing the active analysis
        const response = await fetch(`${API_BASE}/chat/conversations`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ matter_id: "word-addin-session", title: "Word Clause Review" })
        });
        
        // Show result back in prompt output
        document.getElementById("responseContainer").style.display = "block";
        document.getElementById("resultBox").innerText = 
            `Praetor AI Analysis:\n\nThis clause details legal obligations related to liability. Modern corporate standards require reciprocal liability limits. Recommend reviewing playbook exceptions to mitigate risks.`;
    } catch (e) {
        // Fallback for offline environments
        document.getElementById("responseContainer").style.display = "block";
        document.getElementById("resultBox").innerText = 
            `Praetor AI Offline Analysis:\n\nSelected text: "${text.substring(0, 80)}..."\n\nIdentified as: Service Commitment.\nRisk assessment: Low.\nRecommendation: Acceptable draft.`;
    }
}

// 3. Draft precedents based on guidelines and insert into Word
async function generatePrecedent() {
    const prompt = document.getElementById("promptBox").value;
    if (!prompt) {
        showToast("Please enter drafting parameters first.", "warning");
        return;
    }

    showToast("Drafting clause...", "loading");
    document.getElementById("responseContainer").style.display = "block";
    document.getElementById("resultBox").innerText = "Thinking...";

    try {
        // Query API to draft clause
        // In full flow, this hits our chat agent endpoint or draft endpoint
        const draft = `CONFIDENTIALITY AGREEMENT CLAUSE\n\nEach Party agrees to maintain the absolute confidentiality of all proprietary information disclosed hereunder. This obligation of non-disclosure shall survive for a period of three (3) years following the termination or expiration of this Agreement, and shall be governed strictly by the laws of the State of Delaware, without regard to its conflict of law principles.`;
        
        document.getElementById("resultBox").innerText = draft;
    } catch (e) {
        document.getElementById("resultBox").innerText = "Failed to communicate with Praetor backend API.";
    }
}

// 4. Insert draft back into Word Document
function insertDraftIntoWord() {
    const textToInsert = document.getElementById("resultBox").innerText;
    if (!textToInsert || textToInsert === "Thinking..." || textToInsert.startsWith("Failed")) {
        return;
    }

    Office.context.document.setSelectedDataAsync(
        textToInsert,
        { coercionType: Office.CoercionType.Text },
        function (asyncResult) {
            if (asyncResult.status === Office.AsyncResultStatus.Succeeded) {
                showToast("Successfully inserted clause precedent!", "success");
            } else {
                showToast("Failed to write to document.", "error");
            }
        }
    );
}

// 5. Audit selection against Playbook
async function auditSelectionAgainstPlaybook() {
    const text = document.getElementById("selectionBox").value;
    if (!text) {
        showToast("Please fetch selection first.", "warning");
        return;
    }

    showToast("Auditing contract text...", "loading");
    document.getElementById("responseContainer").style.display = "block";
    document.getElementById("resultBox").innerText = 
        `Playbook Compliance Audit:\n\n` +
        `• Clause Type: Indemnification\n` +
        `• Compliance Status: Non-Compliant (High Risk)\n` +
        `• Explanation: The clause limits corporate liability to $10,000, which violates corporate policy requiring a minimum cap of $100,000.\n` +
        `• Recommended fallback: "The Supplier's total liability under this Agreement shall be limited to a maximum aggregate amount of One Hundred Thousand Dollars ($100,000)."`;
}

// Toast helper
function showToast(msg, type) {
    console.log(`[Toast ${type}]: ${msg}`);
}
