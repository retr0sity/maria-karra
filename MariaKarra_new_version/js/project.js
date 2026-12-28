"use strict"

const project_id = window.location.href.split("?id=")[1];
const project = projects.find(x => x.id == project_id);

if (project) {
    showProject(project);
} else {
    document.querySelector(".project-title").textContent = "Project not found";
    document.getElementById("mainImage").hidden = true;
}

function showProject(project) {
    const main_image = document.getElementById("mainImage");
    const thumbnails_dom = document.querySelector(".thumbnails");
    const project_description_dom = document.querySelector(".project-description");

    document.querySelector(".project-title").textContent = project.title;
    main_image.src = project.images[0];
    main_image.alt = project.title;

    project.images.forEach((image, index) => {
        const img = document.createElement("img");
        img.src = image;
        img.className = "thumbnail img-thumbnail";
        if (index === 0) img.className += " active-thumbnail";
        img.alt = project.title;
        img.dataset.index = index;
        thumbnails_dom.appendChild(img);
    })

    if (project.category === 'game-art') {
        project_description_dom.innerHTML = `
        <div class="game-embed-container mb-4">
            ${project.description}
        </div>
    `;
    } else {
        project_description_dom.textContent = project.description;
    }
}
