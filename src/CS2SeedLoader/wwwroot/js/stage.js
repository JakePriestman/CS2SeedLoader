let currentDraggedElement = null;
let dragOriginElement = null;
let isDragging = false;
let blobContainerUrl = "https://sacs2.blob.core.windows.net/teamimages";

function clearSeedZone(e) {
    if (e.target.classList.contains("cross-button-img")) {

        const container = e.target.closest(".seed-container");

        container.querySelectorAll(".seed").forEach(seed => {
            seed.innerHTML = "";
        })
    }
}

document.addEventListener("click", function (e) {
    clearSeedZone(e);
});

document.addEventListener("DOMContentLoaded", () => {
    enableTeamsFunctionality();
});

document.addEventListener('pointermove', dragging);

document.addEventListener('pointerup', () => {
    dragEnd();
});

document.getElementById('saveForm').addEventListener('submit', getImageNamesAndParseToJson);

function dragStart(event) {
    const rect = event.target.getBoundingClientRect();
    dragOriginElement = event.target.parentElement;

    if ((event.target.parentElement.id.includes('team') && event.target.parentElement.id != "teamSection")) {
        currentDraggedElement = event.target.cloneNode(true);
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
    if (currentDraggedElement) {
        const rect = currentDraggedElement.getBoundingClientRect();

        const collidedDropzoneId = returnCollidedDrozoneId(rect);

        if (collidedDropzoneId) {
            const collidedDropzone = document.getElementById(collidedDropzoneId);
            drop(collidedDropzone);
            resetCurrentDraggedElement();
        }

        else {
            resetCurrentDraggedElement();
        }
    }
}

function drop(dropzone) {
    const currentImageSource = currentDraggedElement.src;

    removeDuplicateSeeds(currentImageSource, dropzone);

    dropzone.innerHTML = "";
    dropzone.classList.remove("drag-hover");

    const logo = currentImageSource.split('/').pop().split('.').shift();

    const team = teams.find(t => t.logo === logo);

    dropzone.innerHTML = `
            <img class="dropped-img" src="${blobContainerUrl}/${logo}.png" />
            <span class="seed-name">${team.name}</span>
    `;
}

function removeDuplicateSeeds(currentImageSource, dropzone) {
    const seeds = document.querySelectorAll(".seed");

    const otherSeeds = Array.from(seeds).filter(x => x.id != dropzone.id);

    const duplicates = otherSeeds.filter(seed => {
        const img = seed.querySelector('.dropped-img');
        return img && img.src === currentImageSource;
    });

    duplicates.forEach(d => d.innerHTML = "");
}


function returnCollidedDrozoneId(currentBoundingClientRect) {

    const center = getRectCenter(currentBoundingClientRect);

    const dropzones = document.querySelectorAll('.seed');

    for (const dz of dropzones) {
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

function enableTeamsFunctionality() {
    const teams = Array.from(document.querySelectorAll('.team'));

    teams.forEach(team => {
        enableDrag(team.id);
        team.addEventListener('dragstart', (e) => e.preventDefault());
    });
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

function resetGlobals() {
    isDragging = false;
    currentDraggedElement = null;
    dragOriginElement = null;
}

function resetCurrentDraggedElement() {
    if (currentDraggedElement) {
        currentDraggedElement.remove();
        dragOriginElement.removeAttribute('disabled');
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