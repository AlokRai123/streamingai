"use client";
import { useState } from "react";
import styles from "./page.module.css";

export default function Home() {

  const [message , setMessage] = useState("");
  const [response , setResponse] = useState("");
  const [streaming , setStreaming] = useState("");
  const [loading, setLoading] = useState(false);
  const [streamResponse, setStreamResponse] = useState("");

   const handleChat = async () =>{

    setLoading(true);
    setResponse("");

    try {

     const res = await fetch("/api/chat", {

      method : "POST",
      headers : {
        "content-type" : "application/json",
      },
      body : JSON.stringify({message})
     })

     const data = await res.json();

     setResponse(data.response);
     setLoading(false);
      
    } catch (error) {
      
      setResponse("error" + error.message);
    }
    setLoading(false);
   }

  const handleStreamChat = async () => {
    setStreaming(true);
    setStreamResponse("");

    try {
      
      const res = await fetch("/api/chat-stream",{

        method : "POST",
        headers : {
          "Content-Type" : "application/json",
        },
        body : JSON.stringify({message})
      })

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      

      while(true){
      const {done , value} = await reader.read();
        if(done){
          break;
        }

       const chunk =  decoder.decode(value);
       const lines = chunk.split("\n")

       for(const line of lines){
        if(line.startsWith("data: ")){
          const data =JSON.parse(line.slice(6))
          setStreamResponse((prev) => prev + data.content)
        }
       }
      }

    } catch (error) {
      setStreamResponse("Error : "+ error.message);
    }
    setLoading(false);
  } 

  return (
    <div className={styles.page}>
      <h1>Create a home page of code with chai</h1>

      <div>
        <textarea
         value={message}
         onChange={(e) => setMessage(e.target.value)}
         placeholder="Enter your awesome message here"
         rows={4}
         style={{ width: "100%" , marginBottom : "10px" }}       

        />
      </div> 

      <div>
        <button
          onClick={handleChat}
        style={{padding : "10px 20px" , backgroundColor : "orange"}}>
          {loading ? "Loading..." : "Chat"}
        </button>
        <button
          onClick= {handleStreamChat}
          style={{padding : "10px 20px" , backgroundColor : "green"}}>
          {loading ? "Loading..." : "Stream Chat"}
        </button>
      </div>

      <div style={{
        border : "1px solid #ccc",
        padding : "10px",
         whiteSpace : "pre-wrap",
         fontSize : "28px"
      }}>
        {response}
      </div>

        <div style={{
        border : "1px solid #ccc",
        padding : "10px",
         whiteSpace : "pre-wrap",
         fontSize : "28px"
      }}>
        {streamResponse}
      </div>
    </div>
  );
}
