"use client";

import { useState } from "react";
import { ethers } from "ethers";
import confetti from "canvas-confetti";
import { motion } from "framer-motion";

const contractAddress =
  "0x115B5A65665452db482b45BC41e101897373a3c3";

const abi = [

  "function play(uint256 playerRun) external",

  "function getMatch(address player) view returns(uint256 score,uint256 wickets,uint256 balls,bool inningsOver)",

  "function resetGame() external"
];

export default function Home() {

  const [wallet, setWallet] =
    useState("");

  const [score, setScore] =
    useState(0);

  const [balls, setBalls] =
    useState(0);

  const [status, setStatus] =
    useState("WELCOME TO SEISMIC PREMIER LEAGUE");

  const [computerRun, setComputerRun] =
    useState(null);

  const [loading, setLoading] =
    useState(false);

  async function connectWallet() {

    const accounts =
      await window.ethereum.request({

        method:
          "eth_requestAccounts"
      });

    setWallet(accounts[0]);

    loadMatch(accounts[0]);
  }

  async function loadMatch(address) {

    const provider =
      new ethers.BrowserProvider(
        window.ethereum
      );

    const contract =
      new ethers.Contract(

        contractAddress,

        abi,

        provider
      );

    const data =
      await contract.getMatch(address);

    setScore(Number(data[0]));

    setBalls(Number(data[2]));
  }

  async function play(run) {

    try {

      setLoading(true);

      const provider =
        new ethers.BrowserProvider(
          window.ethereum
        );

      const signer =
        await provider.getSigner();

      const contract =
        new ethers.Contract(

          contractAddress,

          abi,

          signer
        );

      const tx =
        await contract.play(run);

      await tx.wait();

      const data =
        await contract.getMatch(wallet);

      const updatedScore =
        Number(data[0]);

      const updatedBalls =
        Number(data[2]);

      setScore(updatedScore);

      setBalls(updatedBalls);

      const comp =
        Math.floor(
          Math.random() * 6
        ) + 1;

      setComputerRun(comp);

      if(run === comp) {

        setStatus("🔥 OUT 🔥");

      } else {

        setStatus(
          "+" + run + " RUNS"
        );

        if(run === 4) {

          confetti({

            particleCount: 120,

            spread: 90
          });
        }

        if(run === 6) {

          confetti({

            particleCount: 300,

            spread: 180
          });
        }
      }

      if(updatedBalls >= 10) {

        setStatus(
          "🏆 INNINGS COMPLETE 🏆"
        );
      }

    } catch(err) {

      console.log(err);

    } finally {

      setLoading(false);
    }
  }

  async function resetGame() {

    const provider =
      new ethers.BrowserProvider(
        window.ethereum
      );

    const signer =
      await provider.getSigner();

    const contract =
      new ethers.Contract(

        contractAddress,

        abi,

        signer
      );

    const tx =
      await contract.resetGame();

    await tx.wait();

    setScore(0);

    setBalls(0);

    setComputerRun(null);

    setStatus(
      "NEW MATCH STARTED"
    );
  }

  return (

    <main
      className="
      min-h-screen
      text-white
      relative
      overflow-hidden
      bg-[url('https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?q=80&w=2070')]
      bg-cover
      bg-center
    "
    >

      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm"></div>

      <div className="relative z-10 max-w-6xl mx-auto p-8">

        <motion.h1

          initial={{
            opacity: 0,
            y: -100
          }}

          animate={{
            opacity: 1,
            y: 0
          }}

          className="
          text-7xl
          font-black
          text-center
          mb-8
          bg-gradient-to-r
          from-yellow-300
          via-orange-500
          to-red-500
          bg-clip-text
          text-transparent
          drop-shadow-[0_0_30px_rgba(255,165,0,0.8)]
        "
        >

          🏏 SEISMIC HAND CRICKET

        </motion.h1>

        <div className="flex justify-center mb-10">

          <motion.button

            whileHover={{
              scale: 1.08
            }}

            whileTap={{
              scale: 0.95
            }}

            onClick={connectWallet}

            className="
            px-8
            py-4
            rounded-full
            text-xl
            font-bold
            bg-gradient-to-r
            from-cyan-500
            to-blue-700
            shadow-[0_0_40px_rgba(0,200,255,0.8)]
            border
            border-cyan-300
          "
          >

            {

              wallet

              ?

              wallet.slice(0,6)
              +
              "..."
              +
              wallet.slice(-4)

              :

              "CONNECT WALLET"
            }

          </motion.button>

        </div>

        <div className="grid grid-cols-2 gap-8 mb-10">

          <motion.div

            whileHover={{
              scale: 1.03
            }}

            className="
            backdrop-blur-xl
            bg-white/10
            border
            border-green-400/50
            rounded-[30px]
            p-8
            shadow-[0_0_40px_rgba(0,255,120,0.3)]
          "
          >

            <h2 className="text-4xl mb-6 font-bold text-green-300">

              LIVE SCORE

            </h2>

            <p className="text-8xl font-black text-green-400">

              {score}

            </p>

            <p className="mt-4 text-2xl text-white/80">

              BALLS:
              {" "}
              {balls}
              /10
            </p>

          </motion.div>

          <motion.div

            whileHover={{
              scale: 1.03
            }}

            className="
            backdrop-blur-xl
            bg-white/10
            border
            border-red-400/50
            rounded-[30px]
            p-8
            shadow-[0_0_40px_rgba(255,0,80,0.3)]
          "
          >

            <h2 className="text-4xl mb-6 font-bold text-red-300">

              MATCH STATUS

            </h2>

            <motion.p

              key={status}

              initial={{
                scale: 0.5,
                opacity: 0
              }}

              animate={{
                scale: 1,
                opacity: 1
              }}

              className="
              text-5xl
              font-black
              text-yellow-300
              drop-shadow-[0_0_20px_rgba(255,255,0,0.7)]
            "
            >

              {status}

            </motion.p>

            {

              computerRun && (

                <motion.p

                  initial={{
                    opacity: 0
                  }}

                  animate={{
                    opacity: 1
                  }}

                  className="
                  mt-6
                  text-3xl
                  font-bold
                  text-cyan-300
                "
                >

                  COMPUTER:
                  {" "}
                  {computerRun}

                </motion.p>
              )
            }

          </motion.div>

        </div>

        <div className="grid grid-cols-3 gap-8">

          {

            [1,2,3,4,5,6].map(
              (num) => (

                <motion.button

                  whileHover={{
                    scale: 1.12,
                    rotate: 5
                  }}

                  whileTap={{
                    scale: 0.9
                  }}

                  key={num}

                  disabled={loading}

                  onClick={() =>
                    play(num)
                  }

                  className={`
                    h-40
                    rounded-[35px]
                    text-7xl
                    font-black
                    shadow-2xl
                    border-4
                    transition-all
                    duration-300

                    ${
                      num === 6

                      ?

                      "bg-gradient-to-br from-yellow-300 to-orange-600 border-yellow-100 shadow-[0_0_50px_rgba(255,200,0,0.9)]"

                      :

                      num === 4

                      ?

                      "bg-gradient-to-br from-blue-400 to-cyan-700 border-cyan-100 shadow-[0_0_50px_rgba(0,200,255,0.9)]"

                      :

                      "bg-gradient-to-br from-pink-500 to-red-700 border-pink-200 shadow-[0_0_40px_rgba(255,0,120,0.7)]"
                    }
                  `}
                >

                  {num}

                </motion.button>
              )
            )
          }

        </div>

        <div className="flex justify-center mt-12">

          <motion.button

            whileHover={{
              scale: 1.08
            }}

            whileTap={{
              scale: 0.92
            }}

            onClick={resetGame}

            className="
            px-10
            py-5
            rounded-full
            text-3xl
            font-black
            bg-gradient-to-r
            from-red-500
            via-pink-600
            to-purple-700
            border-2
            border-pink-200
            shadow-[0_0_50px_rgba(255,0,120,0.8)]
          "
          >

            🔄 NEW MATCH

          </motion.button>

        </div>

      </div>

    </main>
  );
}
