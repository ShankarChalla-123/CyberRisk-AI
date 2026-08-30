import { BlockchainBlock, BlockchainEventType } from "../types";

// Standard synchronous SHA-256 implementation in pure TypeScript for deterministic blockchain hashing
function sha256Sync(ascii: string): string {
  function rightRotate(value: number, amount: number) {
    return (value >>> amount) | (value << (32 - amount));
  }

  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let lengthProperty = "length";
  let i, j;
  let result = "";

  const words: number[] = [];
  const asciiBitLength = ascii[lengthProperty] * 8;

  let hash = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];

  const k = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];

  let currentBlockIndex = 0;
  for (i = 0; i < ascii[lengthProperty]; i++) {
    const code = ascii.charCodeAt(i);
    words[i >> 2] |= (code & 0xff) << (24 - (i % 4) * 8);
  }

  words[asciiBitLength >> 5] |= 0x80 << (24 - (asciiBitLength % 32));
  words[(((asciiBitLength + 64) >> 9) << 4) + 15] = asciiBitLength;

  for (i = 0; i < words[lengthProperty]; i += 16) {
    const w = words.slice(i, i + 16);
    let a = hash[0];
    let b = hash[1];
    let c = hash[2];
    let d = hash[3];
    let e = hash[4];
    let f = hash[5];
    let g = hash[6];
    let h = hash[7];

    for (j = 0; j < 64; j++) {
      if (j < 16) {
        // use w[j]
      } else {
        const gamma0 = rightRotate(w[j - 15], 7) ^ rightRotate(w[j - 15], 18) ^ (w[j - 15] >>> 3);
        const gamma1 = rightRotate(w[j - 2], 17) ^ rightRotate(w[j - 2], 19) ^ (w[j - 2] >>> 10);
        w[j] = (w[j - 16] + gamma0 + w[j - 7] + gamma1) | 0;
      }

      const s1 = rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + s1 + ch + k[j] + w[j]) | 0;
      const s0 = rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (s0 + maj) | 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) | 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) | 0;
    }

    hash[0] = (hash[0] + a) | 0;
    hash[1] = (hash[1] + b) | 0;
    hash[2] = (hash[2] + c) | 0;
    hash[3] = (hash[3] + d) | 0;
    hash[4] = (hash[4] + e) | 0;
    hash[5] = (hash[5] + f) | 0;
    hash[6] = (hash[6] + g) | 0;
    hash[7] = (hash[7] + h) | 0;
  }

  for (i = 0; i < 8; i++) {
    for (j = 3; j >= 0; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? "0" : "") + b.toString(16);
    }
  }

  return "0x" + result.toUpperCase();
}

/**
 * Calculates a deterministic SHA-256 block hash based on block contents and previous block's hash.
 */
export function calculateBlockHash(
  blockNumber: number,
  timestamp: string,
  eventType: string,
  description: string,
  riskScore: number,
  financialExposureINR: number,
  previousHash: string
): string {
  const payload = JSON.stringify({
    blockNumber,
    timestamp,
    eventType,
    description,
    riskScore,
    financialExposureINR,
    previousHash,
  });

  return sha256Sync(payload);
}

export const GENESIS_PREVIOUS_HASH = "0x0000000000000000000000000000000000000000000000000000000000000000";

/**
 * Initial Genesis Block and seed history for FinBank Technologies CyberRisk AI
 */
export const INITIAL_AUDIT_BLOCKS: BlockchainBlock[] = [
  {
    blockNumber: 0,
    timestamp: "2026-08-28T09:00:00.000Z",
    formattedTime: "Aug 28, 2026, 09:00 AM",
    eventType: "Genesis Block",
    description: "FinBank Technologies CyberRisk AI Genesis Trust Anchor initialized. Baseline telemetry established.",
    riskScore: 76,
    financialExposureINR: 87700000,
    previousHash: GENESIS_PREVIOUS_HASH,
    hash: calculateBlockHash(
      0,
      "2026-08-28T09:00:00.000Z",
      "Genesis Block",
      "FinBank Technologies CyberRisk AI Genesis Trust Anchor initialized. Baseline telemetry established.",
      76,
      87700000,
      GENESIS_PREVIOUS_HASH
    ),
    verificationStatus: "Verified",
  },
  {
    blockNumber: 1,
    timestamp: "2026-08-28T11:30:00.000Z",
    formattedTime: "Aug 28, 2026, 11:30 AM",
    eventType: "Baseline Risk Assessment Generated",
    description: "Multi-asset quantitative FAIR loss assessment completed across 6 critical banking databases and bastion nodes.",
    riskScore: 76,
    financialExposureINR: 87700000,
    previousHash: "", // Will be filled dynamically below
    hash: "",
    verificationStatus: "Verified",
  },
  {
    blockNumber: 2,
    timestamp: "2026-08-29T14:15:00.000Z",
    formattedTime: "Aug 29, 2026, 02:15 PM",
    eventType: "Compliance Assessment Generated",
    description: "Audited multi-framework compliance posture: NIST CSF 2.0 (79%), ISO/IEC 27001 (72%), CIS Controls (81%).",
    riskScore: 76,
    financialExposureINR: 87700000,
    previousHash: "",
    hash: "",
    verificationStatus: "Verified",
  },
  {
    blockNumber: 3,
    timestamp: "2026-08-29T18:45:00.000Z",
    formattedTime: "Aug 29, 2026, 06:45 PM",
    eventType: "Security Control Enabled",
    description: "Automated Patch Management & Vulnerability Scanning SLA enabled on Core Banking API Gateway.",
    riskScore: 68,
    financialExposureINR: 69400000,
    previousHash: "",
    hash: "",
    verificationStatus: "Verified",
  },
  {
    blockNumber: 4,
    timestamp: "2026-08-30T00:10:00.000Z",
    formattedTime: "Aug 30, 2026, 12:10 AM",
    eventType: "Investment Optimization Applied",
    description: "Knapsack solver package deployed (₹10.0 L allocation). Applied Automated Patching and Network Microsegmentation.",
    riskScore: 52,
    financialExposureINR: 51300000,
    previousHash: "",
    hash: "",
    verificationStatus: "Verified",
  },
];

// Dynamically compute cryptographic chain for initial seed blocks
for (let i = 1; i < INITIAL_AUDIT_BLOCKS.length; i++) {
  const prevBlock = INITIAL_AUDIT_BLOCKS[i - 1];
  const currBlock = INITIAL_AUDIT_BLOCKS[i];
  currBlock.previousHash = prevBlock.hash;
  currBlock.hash = calculateBlockHash(
    currBlock.blockNumber,
    currBlock.timestamp,
    currBlock.eventType,
    currBlock.description,
    currBlock.riskScore,
    currBlock.financialExposureINR,
    currBlock.previousHash
  );
}

export interface ChainVerificationResult {
  isValid: boolean;
  tamperedBlockIndex?: number;
  message: string;
  totalBlocksVerified: number;
}

/**
 * Validates the entire blockchain audit ledger:
 * 1. Checks Genesis block previous hash format
 * 2. Checks every subsequent block's previousHash matches prior block's hash
 * 3. Re-computes and matches every block's cryptographic SHA-256 hash
 */
export function verifyChainIntegrity(chain: BlockchainBlock[]): ChainVerificationResult {
  if (!chain || chain.length === 0) {
    return {
      isValid: false,
      message: "Audit ledger is empty.",
      totalBlocksVerified: 0,
    };
  }

  // Verify Genesis Block #0
  const genesis = chain[0];
  if (genesis.previousHash !== GENESIS_PREVIOUS_HASH) {
    return {
      isValid: false,
      tamperedBlockIndex: 0,
      message: "Genesis Block #0 has an invalid root hash anchor.",
      totalBlocksVerified: 0,
    };
  }

  const expectedGenesisHash = calculateBlockHash(
    genesis.blockNumber,
    genesis.timestamp,
    genesis.eventType,
    genesis.description,
    genesis.riskScore,
    genesis.financialExposureINR,
    genesis.previousHash
  );

  if (genesis.hash !== expectedGenesisHash) {
    return {
      isValid: false,
      tamperedBlockIndex: 0,
      message: "Genesis Block #0 cryptographic hash mismatch. Data modified.",
      totalBlocksVerified: 0,
    };
  }

  // Verify subsequent blocks
  for (let i = 1; i < chain.length; i++) {
    const current = chain[i];
    const previous = chain[i - 1];

    // Check pointer integrity
    if (current.previousHash !== previous.hash) {
      return {
        isValid: false,
        tamperedBlockIndex: i,
        message: `Block #${current.blockNumber.toString().padStart(3, "0")} references an invalid previous hash. Chain broken between Block #${previous.blockNumber} and #${current.blockNumber}.`,
        totalBlocksVerified: i,
      };
    }

    // Check hash integrity
    const expectedHash = calculateBlockHash(
      current.blockNumber,
      current.timestamp,
      current.eventType,
      current.description,
      current.riskScore,
      current.financialExposureINR,
      current.previousHash
    );

    if (current.hash !== expectedHash) {
      return {
        isValid: false,
        tamperedBlockIndex: i,
        message: `Block #${current.blockNumber.toString().padStart(3, "0")} hash mismatch. Record payload has been tampered with!`,
        totalBlocksVerified: i,
      };
    }
  }

  return {
    isValid: true,
    message: "Blockchain Audit Chain Verified. No tampering detected across all blocks.",
    totalBlocksVerified: chain.length,
  };
}

export function formatHashDisplay(hash: string): string {
  if (!hash) return "0x0000...0000";
  if (hash.length <= 16) return hash;
  return `${hash.slice(0, 8)}...${hash.slice(-6)}`;
}
