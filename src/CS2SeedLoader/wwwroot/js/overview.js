function toggleNewEventForm() {
    const newEventDiv = document.getElementById('newEventForm');

    if (newEventDiv) {
        newEventDiv.classList.toggle('show');
    }
}