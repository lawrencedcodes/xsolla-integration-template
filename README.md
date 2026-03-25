# Xsolla Unity Integration Template

This repository contains a simple, secure example of integrating Xsolla Pay Station into a Unity game using a Node.js backend. 

By using a backend server, you keep your publisher credentials secure and avoid hardcoding them directly into your game client.

## Project Structure

*   `server.js`: A Node.js Express server that acts as a secure intermediary. It receives requests from the game client, authenticates with the API, generates a secure payment token, and sends it back to the client.
*   `StoreManager.cs`: A C# Unity script that demonstrates how to request the token from your backend and open the Web Shop (Pay Station 3) in the user's browser.

## Architecture

1.  **Unity Client:** The player clicks an "Open Store" button in the game. The `StoreManager.cs` script sends an HTTP POST request to the Node.js backend with the player's ID and email.
2.  **Node.js Backend:** The `server.js` script receives the request, constructs a payload using secure credentials, and requests a Pay Station token from the Merchant API.
3.  **Unity Client:** The backend returns the secure token to the Unity client. The client then appends this token to the Pay Station URL and opens it in the default web browser.

## Getting Started

### 1. Backend Setup (Node.js)

1.  Ensure you have Node.js installed on your machine.
2.  Navigate to the directory containing `server.js` and initialize a project/install dependencies:
    ```bash
    npm init -y
    npm install express dotenv
    ```
3.  Create a `.env` file in the same directory as `server.js` and configure your environment variables. Refer to `server.js` to see the expected variables for Merchant ID, Project ID, and your private key.
4.  Start the server:
    ```bash
    node server.js
    ```
    *You should see a message indicating the server is running.*

### 2. Unity Client Setup (C#)

1.  Add the `StoreManager.cs` (class `XsollaStoreManager`) script to a GameObject in your Unity scene.
2.  Link the `OnStoreButtonClicked` method to a UI Button's `OnClick()` event in the Unity Editor.
3.  Ensure the `backendUrl` in the script matches your running Node.js server (it defaults to `http://localhost:3000/api/payments/token`).
4.  Play the scene and click the button. You should see a debug log confirming success, and your web browser will open to the Pay Station.

## Security Note

**Never** put your private keys or IDs directly into your Unity code. Always use a backend server to handle interactions with the Merchant API, as demonstrated in this template.
