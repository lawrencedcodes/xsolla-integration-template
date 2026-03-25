using System.Collections;
using UnityEngine;
using UnityEngine.Networking;
using System.Text;

public class XsollaStoreManager : MonoBehaviour
{
    // The URL of the Node.js Lighthouse server you built
    private string backendUrl = "http://localhost:3000/api/payments/token";

    // Called when the player clicks the "Open Store" UI button in Unity
    public void OnStoreButtonClicked()
    {
        StartCoroutine(FetchTokenAndOpenStore("player_12345", "user@email.com"));
    }

    private IEnumerator FetchTokenAndOpenStore(string playerId, string email)
    {
        // 1. Create the JSON payload for your Node server
        string jsonPayload = $"{{\"playerId\":\"{playerId}\", \"userEmail\":\"{email}\"}}";
        
        UnityWebRequest request = new UnityWebRequest(backendUrl, "POST");
        byte[] bodyRaw = Encoding.UTF8.GetBytes(jsonPayload);
        request.uploadHandler = new UploadHandlerRaw(bodyRaw);
        request.downloadHandler = new DownloadHandlerBuffer();
        request.SetRequestHeader("Content-Type", "application/json");

        // 2. Wait for the Node server to respond
        yield return request.SendWebRequest();

        if (request.result == UnityWebRequest.Result.Success)
        {
            // 3. Extract the secure token from your Node server's response
            string responseText = request.downloadHandler.text;
            string token = ExtractTokenFromResponse(responseText); 

            // 4. Command the player's device to open the secure Xsolla Web Shop
            string xsollaUrl = "https://secure.xsolla.com/paystation3/?access_token=" + token;
            Application.OpenURL(xsollaUrl);
            
            Debug.Log("Successfully opened Xsolla Pay Station securely!");
        }
        else
        {
            Debug.LogError("Failed to reach backend: " + request.error);
        }
    }

    // Helper method to grab the token from the JSON
    private string ExtractTokenFromResponse(string json)
    {
        TokenResponse response = JsonUtility.FromJson<TokenResponse>(json);
        return response.token;
    }

    // Data class to match your Node.js JSON response
    [System.Serializable]
    private class TokenResponse
    {
        public string message;
        public string token;
    }
}
