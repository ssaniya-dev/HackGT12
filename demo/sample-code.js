// Sample JavaScript code with various issues for demonstration
var username = "admin";
var password = "password123"; // Security issue: hardcoded password

function calculateTotal(items) {
    var total = 0;
    for (var i = 0; i < items.length; i++) { // Performance issue: inefficient loop
        if (items[i].price > 0) {
            total += items[i].price;
        }
    }
    return total;
}

// Style issues
if (user == null) { // Should use ===
    console.log("User not found");
}

// Security vulnerability
function processUserInput(input) {
    return eval(input); // Critical security issue
}

// Performance issue
function renderItems(items) {
    var html = "";
    for (var i = 0; i < items.length; i++) {
        html += "<div>" + items[i].name + "</div>"; // String concatenation in loop
    }
    document.getElementById("container").innerHTML = html; // XSS vulnerability
}

// Complexity issue
function complexFunction(data) {
    if (data) {
        if (data.users) {
            if (data.users.length > 0) {
                for (var i = 0; i < data.users.length; i++) {
                    if (data.users[i].active) {
                        if (data.users[i].permissions) {
                            if (data.users[i].permissions.admin) {
                                return true;
                            }
                        }
                    }
                }
            }
        }
    }
    return false;
}

// Memory leak potential
function setupEventListeners() {
    document.addEventListener('click', function() {
        console.log('Button clicked');
    });
    // Missing cleanup
}

// Async anti-pattern
async function fetchData() {
    const user = await fetch('/api/user');
    const profile = await fetch('/api/profile'); // Should use Promise.all
    const settings = await fetch('/api/settings');
    
    return {
        user: await user.json(),
        profile: await profile.json(),
        settings: await settings.json()
    };
}
