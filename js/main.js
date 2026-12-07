/*
    Name: Zoha Sheikh
    Course: INF 651 - Front End Web Development I
    Final Project: Acme Blogs

    Description:
    This application retrieves employee information, blog posts,
    and comments from the JSONPlaceholder API. It allows users
    to select an employee, view their posts, and show or hide
    comments associated with each post.
*/


// 1. Create an HTML element with text and an optional class.
function createElemWithText(tag = "p", text = "", className) {
    const element = document.createElement(tag);

    element.textContent = text;

    if (className) {
        element.className = className;
    }

    return element;
}


// 2. Create an array of option elements from user data.
function createSelectOptions(users) {
    if (!users) return;

    const options = [];

    users.forEach(user => {
        const option = document.createElement("option");

        option.value = user.id;
        option.textContent = user.name;

        options.push(option);
    });

    return options;
}


// 3. Toggle the visibility of a post's comment section.
function toggleCommentSection(postId) {
    if (!postId) return;

    const section = document.querySelector(
        `section[data-post-id="${postId}"]`
    );

    if (section) {
        section.classList.toggle("hide");
    }

    return section;
}


// 4. Toggle the text displayed on the comment button.
function toggleCommentButton(postId) {
    if (!postId) return;

    const button = document.querySelector(
        `button[data-post-id="${postId}"]`
    );

    if (button) {
        button.textContent =
            button.textContent === "Show Comments"
                ? "Hide Comments"
                : "Show Comments";
    }

    return button;
}


// 5. Remove all child elements from a parent element.
function deleteChildElements(parentElement) {
    // Verify that the parameter is an HTML element.
    if (!(parentElement instanceof HTMLElement)) return;

    let child = parentElement.lastElementChild;

    while (child) {
        parentElement.removeChild(child);
        child = parentElement.lastElementChild;
    }

    return parentElement;
}


// 6. Add click event listeners to the comment buttons.
function addButtonListeners() {
    const buttons = document.querySelectorAll("main button");

    buttons.forEach(button => {
        const postId = button.dataset.postId;

        if (postId && !button.commentHandler) {
            // Store the handler so it can be removed later.
            button.commentHandler = function(event) {
                toggleComments(event, postId);
            };

            button.addEventListener(
                "click",
                button.commentHandler
            );
        }
    });

    return buttons;
}


// 7. Remove click event listeners from the comment buttons.
function removeButtonListeners() {
    const buttons = document.querySelectorAll("main button");

    buttons.forEach(button => {
        const postId = button.dataset.postId;

        if (postId && button.commentHandler) {
            button.removeEventListener(
                "click",
                button.commentHandler
            );

            delete button.commentHandler;
        }
    });

    return buttons;
}


// 8. Create comment articles inside a document fragment.
function createComments(comments) {
    if (!comments) return;

    const fragment = document.createDocumentFragment();

    comments.forEach(comment => {
        const article = document.createElement("article");

        const heading = createElemWithText(
            "h3",
            comment.name
        );

        const body = createElemWithText(
            "p",
            comment.body
        );

        const email = createElemWithText(
            "p",
            `From: ${comment.email}`
        );

        // Append the comment elements to the article.
        article.append(heading, body, email);

        // Append the article to the document fragment.
        fragment.append(article);
    });

    return fragment;
}


// 9. Populate the employee selection menu.
function populateSelectMenu(users) {
    if (!users) return;

    const selectMenu = document.getElementById("selectMenu");

    const options = createSelectOptions(users);

    options.forEach(option => {
        selectMenu.append(option);
    });

    return selectMenu;
}


// 10. Retrieve all users from the JSONPlaceholder API.
async function getUsers() {
    try {
        const response = await fetch(
            "https://jsonplaceholder.typicode.com/users"
        );

        const users = await response.json();

        return users;

    } catch (error) {
        console.error(error);
    }
}


// 11. Retrieve all posts belonging to a specific user.
async function getUserPosts(userId) {
    if (!userId) return;

    try {
        const response = await fetch(
            `https://jsonplaceholder.typicode.com/posts?userId=${userId}`
        );

        const posts = await response.json();

        return posts;

    } catch (error) {
        console.error(error);
    }
}


// 12. Retrieve information about a specific user.
async function getUser(userId) {
    if (!userId) return;

    try {
        const response = await fetch(
            `https://jsonplaceholder.typicode.com/users/${userId}`
        );

        const user = await response.json();

        return user;

    } catch (error) {
        console.error(error);
    }
}


// 13. Retrieve all comments belonging to a specific post.
async function getPostComments(postId) {
    if (!postId) return;

    try {
        const response = await fetch(
            `https://jsonplaceholder.typicode.com/comments?postId=${postId}`
        );

        const comments = await response.json();

        return comments;

    } catch (error) {
        console.error(error);
    }
}


// 14. Create a hidden comment section for a post.
async function displayComments(postId) {
    if (!postId) return;

    const section = document.createElement("section");

    // Associate the section with its corresponding post.
    section.dataset.postId = postId;

    // Comments should initially be hidden.
    section.classList.add("comments", "hide");

    const comments = await getPostComments(postId);

    const fragment = createComments(comments);

    if (fragment) {
        section.append(fragment);
    }

    return section;
}


// 15. Create blog post articles inside a document fragment.
async function createPosts(posts) {
    if (!posts) return;

    const fragment = document.createDocumentFragment();

    // Process all posts concurrently to reduce loading time.
    const articles = await Promise.all(
        posts.map(async post => {
            const article = document.createElement("article");

            // Create the post title.
            const title = createElemWithText(
                "h2",
                post.title
            );

            // Create the post body.
            const body = createElemWithText(
                "p",
                post.body
            );

            // Display the post ID.
            const postId = createElemWithText(
                "p",
                `Post ID: ${post.id}`
            );

            // Retrieve author information and comments concurrently.
            const [author, section] = await Promise.all([
                getUser(post.userId),
                displayComments(post.id)
            ]);

            // Display the author's name and company.
            const authorInfo = createElemWithText(
                "p",
                `Author: ${author.name} with ${author.company.name}`
            );

            // Display the company's catchphrase.
            const catchPhrase = createElemWithText(
                "p",
                author.company.catchPhrase
            );

            // Create the button used to display comments.
            const button = createElemWithText(
                "button",
                "Show Comments"
            );

            button.dataset.postId = post.id;

            // Append all elements in the required order.
            article.append(
                title,
                body,
                postId,
                authorInfo,
                catchPhrase,
                button,
                section
            );

            return article;
        })
    );

    // Append the completed articles in their original order.
    articles.forEach(article => {
        fragment.append(article);
    });

    return fragment;
}


// 16. Display posts or the default message.
async function displayPosts(posts) {
    const main = document.querySelector("main");

    const element = posts?.length
        ? await createPosts(posts)
        : createElemWithText(
            "p",
            "Select an Employee to display their posts.",
            "default-text"
        );

    main.append(element);

    return element;
}


// 17. Toggle both the comment section and its button.
function toggleComments(event, postId) {
    // Verify that both required parameters are provided.
    if (!event || !event.target || !postId) return;

    event.target.listener = true;

    const section = toggleCommentSection(postId);

    const button = toggleCommentButton(postId);

    return [section, button];
}


// 18. Remove old posts and display the newly selected posts.
async function refreshPosts(posts) {
    if (!posts) return;

    // Remove listeners from the existing buttons.
    const removeButtons = removeButtonListeners();

    // Remove the existing elements from main.
    const main = deleteChildElements(
        document.querySelector("main")
    );

    // Display the new posts.
    const fragment = await displayPosts(posts);

    // Add listeners to the newly created buttons.
    const addButtons = addButtonListeners();

    return [removeButtons, main, fragment, addButtons];
}


// 19. Handle changes to the employee selection menu.
async function selectMenuChangeEventHandler(event) {
    // Verify that an event parameter is provided.
    if (!event) return;

    const selectMenu = document.getElementById("selectMenu");

    // Disable the menu while posts are being retrieved.
    selectMenu.disabled = true;

    // Retrieve the selected user ID or use the default ID.
    let userId = event.target?.value || 1;

    // Verify that the user ID is a valid integer from 1 to 10.
    if (
        !Number.isInteger(Number(userId)) ||
        Number(userId) < 1 ||
        Number(userId) > 10
    ) {
        userId = 1;
    }

    try {
        // Retrieve posts belonging to the selected employee.
        const posts = await getUserPosts(userId);

        // Refresh the page with the selected employee's posts.
        const refreshPostsArray = await refreshPosts(posts);

        return [userId, posts, refreshPostsArray];

    } finally {
        // Enable the menu after processing is complete.
        selectMenu.disabled = false;
    }
}


// 20. Initialize the page by retrieving and displaying users.
async function initPage() {
    const users = await getUsers();

    const select = populateSelectMenu(users);

    return [users, select];
}


// 21. Initialize the application and register the change listener.
function initApp() {
    initPage();

    const selectMenu = document.getElementById("selectMenu");

    selectMenu.addEventListener(
        "change",
        selectMenuChangeEventHandler
    );
}


// Start the application after the DOM has finished loading.
document.addEventListener("DOMContentLoaded", initApp);