
document.addEventListener("headerLoaded", initializeReader, { once: true });


function initializeReader() {

    const synth = window.speechSynthesis;

    // Reader elements
    const toggleButton = document.getElementById("readerToggle");
    const readerIcon = document.getElementById("readerIcon");
    const readerLabel = document.getElementById("readerLabel");

    const previousButton = document.getElementById("readerPrevious");
    const nextButton = document.getElementById("readerNext");

    const volumeSlider = document.getElementById("readerVolume");
    const volumeValue = document.getElementById("volumeValue");

    const readerStatus = document.getElementById("readerStatus");


    // Verify HTML elements
    if (
        !toggleButton ||
        !readerIcon ||
        !readerLabel ||
        !previousButton ||
        !nextButton ||
        !volumeSlider ||
        !volumeValue ||
        !readerStatus
    ) {
        console.error("Reader controls could not be found.");
        return;
    }

    if (
        !synth ||
        typeof SpeechSynthesisUtterance === "undefined"
    ) {
        toggleButton.disabled = true;
        readerStatus.textContent = "Speech not supported";
        return;
    }


    // Reader variables
    let chunks = [];
    let currentChunk = 0;
    let resumeOffset = 0;

    let currentUtterance = null;

    let isReading = false;
    let isPaused = false;
    let finished = false;

    let requestId = 0;
    let volumeTimer = null;


    // Divide text into short chunks
    function splitText(text, maxWords = 8) {

        const words = text.match(/\S+/g) || [];
        const result = [];

        for (let i = 0; i < words.length; i += maxWords) {
            result.push(words.slice(i, i + maxWords).join(" "));
        }

        return result;
    }


    // Get website content
    function getPageContent() {

        const content = document.getElementById("page-content");

        if (!content) return [];

        return splitText(content.innerText.trim());

    }


    // Update controls
    function updateControls() {

        if (!isReading) {

            readerIcon.textContent = "▶";
            readerLabel.textContent = finished ? "Read Again" : "Read Page";

        } else if (isPaused) {

            readerIcon.textContent = "▶";
            readerLabel.textContent = "Resume";

        } else {

            readerIcon.textContent = "Ⅱ";
            readerLabel.textContent = "Pause";

        }

        previousButton.disabled = !isReading;
        nextButton.disabled = !isReading;

        if (finished) {

            readerStatus.textContent = "Finished";

        } else if (isPaused) {

            readerStatus.textContent = "Paused";

        } else if (isReading) {

            readerStatus.textContent =
                `Reading ${currentChunk + 1} of ${chunks.length}`;

        } else {

            readerStatus.textContent = "Ready";

        }

    }


    // Cancel current speech
    function cancelCurrent() {

        requestId++;

        currentUtterance = null;

        synth.cancel();

    }


    // Start reading
    function startReading() {

        chunks = getPageContent();

        if (!chunks.length) {

            readerStatus.textContent = "No content found";
            return;

        }

        currentChunk = 0;
        resumeOffset = 0;

        isReading = true;
        isPaused = false;
        finished = false;

        speakCurrent();

        updateControls();

    }


    // Speak current chunk
    function speakCurrent() {

        if (!isReading || isPaused) return;

        if (currentChunk >= chunks.length) {

            finishReading();
            return;

        }

        const request = ++requestId;

        const startOffset = resumeOffset;

        const text = chunks[currentChunk].slice(startOffset);

        const speech = new SpeechSynthesisUtterance(text);

        currentUtterance = speech;

        // Speech settings
        speech.volume = Number(volumeSlider.value);
        speech.rate = 1;
        speech.pitch = 1;
        speech.lang = document.documentElement.lang || "en-US";


        // Track the latest spoken word boundary
        speech.onboundary = (event) => {

            if (request !== requestId) return;

            if (typeof event.charIndex === "number") {

                resumeOffset = startOffset + event.charIndex;

            }

        };


        // When chunk finishes
        speech.onend = () => {

            if (request !== requestId) return;

            currentUtterance = null;

            currentChunk++;
            resumeOffset = 0;

            if (currentChunk >= chunks.length) {

                finishReading();

            } else {

                updateControls();
                speakCurrent();

            }

        };


        // Handle errors
        speech.onerror = (event) => {

            if (request !== requestId) return;

            currentUtterance = null;

            if (
                event.error !== "canceled" &&
                event.error !== "interrupted"
            ) {

                console.error("Speech error:", event.error);

                finishReading();

            }

        };


        synth.speak(speech);

    }


    // Read / Pause / Resume
    toggleButton.addEventListener("click", () => {

        if (!isReading) {

            startReading();

        } else if (!isPaused) {

            // Pause immediately by cancelling current request
            isPaused = true;

            cancelCurrent();

            updateControls();

        } else {

            // Resume from saved position
            isPaused = false;

            updateControls();

            speakCurrent();

        }

    });


    // Previous chunk
    previousButton.addEventListener("click", () => {

        if (!isReading) return;

        currentChunk = Math.max(0, currentChunk - 1);

        resumeOffset = 0;

        cancelCurrent();

        if (!isPaused) {
            speakCurrent();
        }

        updateControls();

    });


    // Next chunk
    nextButton.addEventListener("click", () => {

        if (!isReading) return;

        currentChunk++;

        resumeOffset = 0;

        cancelCurrent();

        if (currentChunk >= chunks.length) {

            finishReading();
            return;

        }

        if (!isPaused) {
            speakCurrent();
        }

        updateControls();

    });


    // Volume control
    volumeSlider.addEventListener("input", () => {

        const volume = Number(volumeSlider.value);

        volumeValue.textContent =
            Math.round(volume * 100) + "%";


        // Restart current speech using the new volume
        if (isReading && !isPaused && currentUtterance) {

            clearTimeout(volumeTimer);

            volumeTimer = setTimeout(() => {

                if (!isReading || isPaused || !currentUtterance) return;

                cancelCurrent();

                speakCurrent();

            }, 150);

        }

    });


    // Finish reading
    function finishReading() {

        cancelCurrent();

        isReading = false;
        isPaused = false;
        finished = true;

        currentChunk = 0;
        resumeOffset = 0;

        updateControls();

    }


    updateControls();

    console.log("Website reader initialized successfully!");

}
