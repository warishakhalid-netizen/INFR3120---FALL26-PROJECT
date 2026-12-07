function urlAnalyzer(url){
    //Tells JS to make a new URL object (url is the link we receive from the user)
     let parsedUrl;
    try {
        parsedUrl = new URL(url);
    } catch (error) {
        //Error checking for invalid URLs
        console.log("Invalid URL:", url);
        return;
    }
    console.log("Original URL:", url);
    //Meant to store http or https for encrypted vs. unencrypted connection
    console.log("Protocol:", parsedUrl.protocol);
    //Extracts the hostname because most of the phishing checks focus on the domain
    console.log("Hostname:", parsedUrl.hostname);
    //Extracts the path to tell us which page the link points to 
    console.log("Path:", parsedUrl.pathname);
}
urlAnalyzer('hello');
urlAnalyzer('https://www.example.com/login');
urlAnalyzer('http://192.0.2.10/account/login');