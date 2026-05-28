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
    useState("Start Your Innings");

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

  async function loadMatch(
    address
  ) {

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
      await contract.getMatch(
        address
      );

    setScore(Number(data[0]));

    setBalls(Number(data[2]));

    if(data[3]) {

      setStatus("INNINGS OVER");
    }
  }

  async function play(
    run
  ) {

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

        setStatus("OUT!");

      } else {

        setStatus(
          "+" + run + " RUNS"
        );

        if(run === 4 || run === 6) {

          confetti({

            particleCount: 150,

            spread: 100
          });
        }
      }

      if(updatedBalls >= 10) {

        setStatus(
          "INNINGS COMPLETE"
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

    setStatus(
      "NEW MATCH STARTED"
    );

    setComputerRun(null);
  }

  return (

    <main className="min-h-screen bg-gradient-to-b from-green-900 via-black to-black text-white overflow-hidden">

      <div className="max-w-5xl mx-auto p-8">

        <motion.h1

          initial={{
            opacity: 0,
            y: -50
          }}

          animate={{
            opacity: 1,
            y: 0
          }}

          className="text-6xl font-bold text-center mb-8 text-yellow-400"
        >

          🏏 Seismic Hand Cricket

        </motion.h1>

        <div className="flex justify-center mb-8">

          <button

            onClick={connectWallet}

            className="bg-blue-600 px-6 py-3 rounded-2xl text-xl shadow-lg hover:scale-105 transition"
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

              "Connect Wallet"
            }

          </button>

        </div>

        <div className="grid grid-cols-2 gap-6 mb-10">

          <div className="bg-black/50 p-6 rounded-3xl border border-yellow-500">

            <h2 className="text-3xl mb-4">

              Scoreboard

            </h2>

            <p className="text-5xl font-bold text-green-400">

              {score}

            </p>

            <p className="mt-4 text-xl">

              Balls:
              {" "}
              {balls}
              /10
            </p>

          </div>

          <div className="bg-black/50 p-6 rounded-3xl border border-red-500">

            <h2 className="text-3xl mb-4">

              Match Status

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

              className="text-4xl font-bold text-yellow-400"
            >

              {status}

            </motion.p>

            {

              computerRun && (

                <p className="mt-4 text-2xl">

                  Computer:
                  {" "}
                  {computerRun}
                </p>
              )
            }

          </div>

        </div>

        <div className="grid grid-cols-3 gap-6">

          {

            [1,2,3,4,5,6].map(
              (num) => (

                <motion.button

                  whileHover={{
                    scale: 1.1
                  }}

                  whileTap={{
                    scale: 0.9
                  }}

                  key={num}

                  disabled={loading}

                  onClick={() =>
                    play(num)
                  }

                  className="bg-gradient-to-r from-yellow-500 to-orange-600 p-8 rounded-3xl text-5xl font-bold shadow-2xl"
                >

                  {num}

                </motion.button>
              )
            )
          }

        </div>

        <div className="flex justify-center mt-10">

          <button

            onClick={resetGame}

            className="bg-red-600 px-8 py-4 rounded-3xl text-2xl hover:scale-105 transition"
          >

            Reset Match

          </button>

        </div>

      </div>

    </main>
  );
}
