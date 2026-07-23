let currentDraggedElement = null;
let dragOriginElement = null;
let isDragging = false;

function clearSeedZone(e) {
    if (e.target.classList.contains("cross-button-img")) {

        const container = e.target.closest(".seed-container");

        container.querySelectorAll(".seed").forEach(seed => {
            const image = seed.querySelector(".dropped-img");

            if (image) {
                enableTeamFromDropzone(image);
            }

            seed.innerHTML = "";
            disableDrag(seed.id);
        })
    }
}

document.addEventListener("click", function (e) {
    clearSeedZone(e);
});

//Images are natively draggable in every browser; without this, the browser's own drag-image
//gesture takes over the pointer session after the first move and cancels our custom drag.
document.addEventListener("dragstart", (e) => {
    if (e.target.tagName === "IMG") e.preventDefault();
});

document.addEventListener("DOMContentLoaded", () => {
    const usedTeamFilenames = getPrefilledSeedTeamFilenames();
    enableTeamsFunctionality(usedTeamFilenames);

    document.querySelectorAll('.seed').forEach(seed => {
        if (seed.querySelector('.dropped-img')) enableDrag(seed.id);
    });
});

document.addEventListener('pointermove', dragging);

document.addEventListener('pointerup', () => {
    dragEnd();
});

document.getElementById('saveForm').addEventListener('submit', getImageNamesAndParseToJson);

document.getElementById('clearAllPicks').addEventListener('click', clearAllSeeds);

function dragStart(event) {
    const rect = event.target.getBoundingClientRect();
    dragOriginElement = event.target.parentElement;

    if (dragOriginElement.id.includes('team') && dragOriginElement.id != "teamSection") {
        currentDraggedElement = event.target.cloneNode(true);
        dragOriginElement.setAttribute('disabled', 'true');
        disableDrag(dragOriginElement.id);
    }
    else if (dragOriginElement.id.includes('seed') && dragOriginElement.id != "seedSection") {
        //Clone for the floating visual and hide (not remove) the original in place -
        //removing the actual pointerdown target from the DOM mid-gesture cuts off further pointer events.
        currentDraggedElement = event.target.cloneNode(true);
        event.target.style.visibility = 'hidden';

        const nameSpan = dragOriginElement.querySelector('.seed-name');
        if (nameSpan) nameSpan.style.visibility = 'hidden';
    }
    else {
        return;
    }

    //Set styling on the item being dragged
    currentDraggedElement.classList.add('dragging');
    currentDraggedElement.style.width = rect.width + "px";
    currentDraggedElement.style.height = rect.height + "px";
    currentDraggedElement.style.left = (event.clientX - rect.width / 2.0) + "px";
    currentDraggedElement.style.top = (event.clientY - rect.height / 2.0) + "px";

    document.body.appendChild(currentDraggedElement);

    isDragging = true;
}

function dragging(event) {

    if (!isDragging) return;

    const rect = currentDraggedElement.getBoundingClientRect();

    const collidedDropzoneId = returnCollidedDrozoneId(rect);

    if (collidedDropzoneId) {
        const collidedDropzone = document.getElementById(collidedDropzoneId);
        collidedDropzone.classList.add('drag-hover');
    }

    //Update currently dragged element position
    currentDraggedElement.style.left = (event.clientX - rect.width / 2.0) + "px";
    currentDraggedElement.style.top = (event.clientY - rect.height / 2.0) + "px";
}

function dragEnd() {
    if (!currentDraggedElement) return;

    const rect = currentDraggedElement.getBoundingClientRect();
    const collidedDropzoneId = returnCollidedDrozoneId(rect);

    if (collidedDropzoneId) {
        const collidedDropzone = document.getElementById(collidedDropzoneId);
        drop(collidedDropzone);
        return;
    }

    if (dragOriginElement.id.includes('seed')) {
        //Missed every dropzone - the origin seed's content was only hidden, never removed, so just discard
        //the floating clone and reveal the original again.
        revealOriginSeed(dragOriginElement);
        currentDraggedElement.remove();
        resetGlobals();
        return;
    }

    resetCurrentDraggedElement();
}

function drop(dropzone) {
    if (dropzone === dragOriginElement) {
        //Dropped back into the same seed it was picked up from
        revealOriginSeed(dragOriginElement);
        currentDraggedElement.remove();
        resetGlobals();
        return;
    }

    const imageCurrentlyInDropzone = dropzone.querySelector('.dropped-img');
    const originIsSeed = dragOriginElement.id.includes('seed');
    const originSeed = dragOriginElement;

    if (imageCurrentlyInDropzone) {
        if (originIsSeed) {
            swapSeeds(originSeed, dropzone);
        }
        else {
            enableTeamFromDropzone(imageCurrentlyInDropzone);
            placeImageInDropzone(dropzone);
        }
    }
    else {
        placeImageInDropzone(dropzone);

        if (originIsSeed) {
            originSeed.innerHTML = '';
            disableDrag(originSeed.id);
        }
    }
}

function revealOriginSeed(seed) {
    const image = seed.querySelector('.dropped-img');
    if (image) image.style.visibility = '';

    const nameSpan = seed.querySelector('.seed-name');
    if (nameSpan) nameSpan.style.visibility = '';
}

function placeImageInDropzone(dropzone) {
    currentDraggedElement.style = '';
    currentDraggedElement.classList.remove('dragging');
    currentDraggedElement.className = 'dropped-img';

    dropzone.innerHTML = '';
    dropzone.appendChild(currentDraggedElement);
    appendSeedName(dropzone, currentDraggedElement);

    dropzone.classList.remove('drag-hover');
    enableDrag(dropzone.id);

    resetGlobals();
}

function swapSeeds(originSeed, destinationSeed) {
    originSeed.innerHTML = destinationSeed.innerHTML;

    destinationSeed.innerHTML = '';
    currentDraggedElement.style = '';
    currentDraggedElement.classList.remove('dragging');
    currentDraggedElement.className = 'dropped-img';
    destinationSeed.appendChild(currentDraggedElement);
    appendSeedName(destinationSeed, currentDraggedElement);

    destinationSeed.classList.remove('drag-hover');
    enableDrag(originSeed.id);
    enableDrag(destinationSeed.id);

    resetGlobals();
}

function appendSeedName(dropzone, imgElement) {
    const logo = imgElement.src.split('/').pop().split('.').shift();
    const team = teams.find(t => t.logo === logo);

    const nameSpan = document.createElement('span');
    nameSpan.className = 'seed-name';
    nameSpan.textContent = team ? team.name : '';

    dropzone.appendChild(nameSpan);
}

function enableTeamFromDropzone(imageInDropzone) {
    const filename = imageInDropzone.src.split('/').pop();

    const disabledTeams = document.querySelectorAll('.team[disabled]');

    disabledTeams.forEach(team => {
        const existingImg = team.querySelector('.team-img');

        if (existingImg && existingImg.src.split('/').pop() === filename) {
            team.removeAttribute('disabled');
            enableDrag(team.id);
        }
    });
}

function getPrefilledSeedTeamFilenames() {
    return Array.from(document.querySelectorAll('.seed .dropped-img'))
        .map(img => img.src.split('/').pop());
}

function enableTeamsFunctionality(usedTeamFilenames = []) {
    document.querySelectorAll('.team').forEach(team => {
        const teamImg = team.querySelector('.team-img');
        const filename = teamImg.src.split('/').pop();

        if (usedTeamFilenames.includes(filename)) {
            team.setAttribute('disabled', 'true');
            disableDrag(team.id);
        }
        else {
            team.removeAttribute('disabled');
            enableDrag(team.id);
        }
    });
}

function clearAllSeeds() {
    document.querySelectorAll('.seed').forEach(seed => {
        seed.innerHTML = '';
        seed.classList.remove('drag-hover');
        disableDrag(seed.id);
    });

    enableTeamsFunctionality([]);
}

function returnCollidedDrozoneId(currentBoundingClientRect) {

    const center = getRectCenter(currentBoundingClientRect);

    const dropzones = document.querySelectorAll('.seed');

    for (const dz of dropzones) {
        if (dz === dragOriginElement) continue;

        const dzRect = dz.getBoundingClientRect();

        const isColliding =
            center.x > dzRect.left &&
            center.x < dzRect.right &&
            center.y > dzRect.top &&
            center.y < dzRect.bottom;

        if (isColliding) {
            return dz.id;
        }

        else {
            dz.classList.remove('drag-hover');
        }
    }

    return null;
}

function enableDrag(elementId) {
    const element = document.getElementById(elementId);

    if (element && !element._dragHandler) {
        element._dragHandler = function (event) {
            dragStart(event);
        };

        element.addEventListener('pointerdown', element._dragHandler);
    }
}

function disableDrag(elementId) {
    const element = document.getElementById(elementId);

    if (element && element._dragHandler) {
        element.removeEventListener('pointerdown', element._dragHandler);
        delete element._dragHandler;
    }
}

function resetGlobals() {
    isDragging = false;
    currentDraggedElement = null;
    dragOriginElement = null;
}

function resetCurrentDraggedElement() {
    if (currentDraggedElement) {
        currentDraggedElement.remove();
        dragOriginElement.removeAttribute('disabled');
        enableDrag(dragOriginElement.id);
        resetGlobals();
    }
}

function getRectCenter(rect) {
    return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
    };
}

function getImageNamesAndParseToJson() {
    const dropzones = document.querySelectorAll('.seed');

    const imagesData = Array.from(dropzones)
        .map(zone => zone.querySelector('.dropped-img'))
        .filter(img => img)
        .map(img => img.src.split('/').pop());

    const jsonData = JSON.stringify(imagesData);
    const imageData = document.getElementById('seedsToPost');

    imageData.value = jsonData
}
