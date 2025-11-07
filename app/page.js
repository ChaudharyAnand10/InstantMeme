"use client"

import { useEffect, useState } from "react"
import { ethers } from 'ethers'

// Components
import Header from "./components/Header"
import List from "./components/List"
import Token from "./components/Token"
import Trade from "./components/Trade"

// ABIs & Config
import Factory from "./abis/Factory.json"
import config from "./config.json"
import images from "./images.json"
import UploadModal from "./components/UploadModal"

export default function Home() {

  const [provider , setProvider] = useState(null)
  const [account , setAccount]= useState(null)
  const [factory,setFactory]=useState(null)
  const [fee,setFee]=useState(0)
  const [tokens,setTokens]=useState([])
  const [token, setToken] = useState(null)
  const [code, setCode] = useState(null)

  const [showcreate , setShowcreate]=useState(false)
  const [showTrade, setShowTrade] = useState(false)



  // maine bnaya 
  const [showUpload, setShowUpload] = useState(false);

  function toggleCreate(){
    showcreate ? setShowcreate(false) : setShowcreate(true)

  }

   function toggleTrade(token) {
    setToken(token)
    showTrade ? setShowTrade(false) : setShowTrade(true)
  }

  function toggleUpload(){
    showUpload ? setShowUpload(false) : setShowUpload(true)
  }








  // async function loadBlockchainData(){
  //   const provider= new ethers.BrowserProvider(window.ethereum)
  //   setProvider(provider)

  //   const network = await provider.getNetwork()
  //   const factory = new ethers.Contract(config[network.chainId].factory.address , Factory , provider)
  //   setFactory(factory)
  //   // console.log("factory is this ",factory)


  //   const fee = await factory.fee()
  //   setFee(fee)
    


  //   //maine likha ye do line
  //   // const code = await provider.getCode("0x5FbDB2315678afecb367f032d93F642f64180aa3");
  //   // console.log("code is this" ,code);



  //   const totalTokens = await factory.totalTokens()
  //   const tokens = []


  //    if (totalTokens == 0n) {   // ✅ ethers v6 returns BigInt
  //     setTokens([])
  //     return
  //     }

  //   // We'll get the first 6 tokens listed
  //   for (let i = 0; i < totalTokens; i++) {
  //     if (i == 6) {
  //       break
  //     }

  //     const tokenSale = await factory.getTokenSale(i)

  //     // We create our own object to store extra fields
  //     // like images
  //     const token = {
  //       token: tokenSale.token,
  //       name: tokenSale.name,
  //       creator: tokenSale.creator,
  //       sold: tokenSale.sold,
  //       raised: tokenSale.raised,
  //       isOpen: tokenSale.isOpen,
  //       image: images[i]
  //     }

  //     tokens.push(token)
  //   }
    
  //    setTokens(tokens.reverse())


  // }

  async function loadBlockchainData() {
  try {
    // Try connecting to Metamask provider
    const provider = new ethers.BrowserProvider(window.ethereum)
    setProvider(provider)

    // Try getting network
    const network = await provider.getNetwork()

    // Check if contract address exists in config
    const chainId = Number(network.chainId)
    if (!config[chainId] || !config[chainId].factory.address) {
      alert("Contract not deployed on this network.")
      return
    }

    // Check if Hardhat node is running
    const code = await provider.getCode(config[chainId].factory.address)
    setCode(code)
    if (code === "0x") {
      alert("Hardhat node stopped or contract not deployed yet.")
      return
    }

    // Load contract instance
    const factory = new ethers.Contract(
      config[chainId].factory.address,
      Factory,
      provider
    )
    setFactory(factory)

    // Get fee
    const fee = await factory.fee()
    setFee(fee)

    // Get tokens
    const totalTokens = await factory.totalTokens()
    const tokens = []

    if (totalTokens == 0n) {
      setTokens([])
      return
    }

    for (let i = 0n; i < totalTokens; i++) {
      if (i == 6n) break
      const tokenSale = await factory.getTokenSale(i)
      const token = {
        token: tokenSale.token,
        name: tokenSale.name,
        creator: tokenSale.creator,
        sold: tokenSale.sold,
        raised: tokenSale.raised,
        isOpen: tokenSale.isOpen,
        image: images[i]
      }
      tokens.push(token)
    }

    setTokens(tokens.reverse())

  } catch (error) {
    console.log("Blockchain load failed:", error)
    alert("⚠️ Unable to connect to blockchain.\nHardhat node might be stopped or contract not deployed.")
    setCode(null)
  }
}


  useEffect(()=>{
       loadBlockchainData();
  },[])

  return (
    <div className="page">
      <Header account={account} setAccount={setAccount} code={code} toggleUpload={toggleUpload}/>

      <main>
        <div className="create">
          <button onClick={  factory && account &&  toggleCreate} className="btn--fancy">
            {
              !factory ?  (
                "[ Contract not deployed ]"

              ) : !account ? (
                "[ please connect ]"

              ) : (
                "[ start a new token ]"

              )
            }
            

          </button>

        </div>


        <div className="listings">
          <h1>new listings</h1>


          <div className="tokens">
            {!account ? (
              <p>please connect wallet</p>
            ) : tokens.length === 0 ? (
              <p>No tokens listed</p>
            ) : (
              tokens.map((token, index) => (
                <Token
                  toggleTrade={toggleTrade}
                  token={token}
                  key={index}
                />
              ))
            )}
          </div>


        </div>





      </main>

     {
      showcreate && (<List  toggleCreate={toggleCreate} fee={fee} provider={provider} factory={factory}/>)
     }

      {showTrade && (
          <Trade toggleTrade={toggleTrade} token={token} provider={provider} factory={factory} />
        )}

        {showUpload && (
          <UploadModal toggleUpload={toggleUpload} />
        )}


    </div>
  );
}
