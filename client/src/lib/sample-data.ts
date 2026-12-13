// UI-ONLY SAMPLE DATA.
// Nothing in this file talks to the backend. It exists so the pages can be
// designed and reviewed before MongoDB, authentication, and crypto are built.
// Later, these values will be replaced by API responses.

import type {
  ActivityItem,
  SampleUser,
  SecurityAlgorithm,
  VaultFile,
} from "./types";

export const sampleUser: SampleUser = {
  name: "Alex Morgan",
  email: "alex.morgan@example.com",
  initials: "AM",
  accountType: "Personal account",
  memberSince: "September 2026",
};

export const storageUsage = {
  usedBytes: 1_976_000_000,
  totalBytes: 5_368_709_120,
};

export const sampleFiles: VaultFile[] = [
  {
    id: "file-01",
    name: "Q4 Financial Report.pdf",
    category: "document",
    sizeBytes: 2_516_582,
    uploadedAt: "Dec 12, 2026",
    encrypted: true,
  },
  {
    id: "file-02",
    name: "Passport Scan.png",
    category: "image",
    sizeBytes: 1_258_291,
    uploadedAt: "Dec 11, 2026",
    encrypted: true,
  },
  {
    id: "file-03",
    name: "Project Source.zip",
    category: "archive",
    sizeBytes: 19_503_513,
    uploadedAt: "Dec 10, 2026",
    encrypted: true,
  },
  {
    id: "file-04",
    name: "Research Notes.docx",
    category: "document",
    sizeBytes: 350_208,
    uploadedAt: "Dec 9, 2026",
    encrypted: true,
  },
  {
    id: "file-05",
    name: "Family Photo.jpg",
    category: "image",
    sizeBytes: 5_033_164,
    uploadedAt: "Dec 8, 2026",
    encrypted: true,
  },
  {
    id: "file-06",
    name: "Tax Return 2025.pdf",
    category: "document",
    sizeBytes: 872_415,
    uploadedAt: "Dec 6, 2026",
    encrypted: true,
  },
  {
    id: "file-07",
    name: "Database Backup.sql",
    category: "code",
    sizeBytes: 12_582_912,
    uploadedAt: "Dec 5, 2026",
    encrypted: true,
  },
  {
    id: "file-08",
    name: "Course Presentation.pptx",
    category: "document",
    sizeBytes: 4_194_304,
    uploadedAt: "Dec 3, 2026",
    encrypted: true,
  },
  {
    id: "file-09",
    name: "Voice Memo.mp3",
    category: "audio",
    sizeBytes: 3_355_443,
    uploadedAt: "Nov 30, 2026",
    encrypted: true,
  },
  {
    id: "file-10",
    name: "Product Demo.mp4",
    category: "video",
    sizeBytes: 41_943_040,
    uploadedAt: "Nov 28, 2026",
    encrypted: true,
  },
  {
    id: "file-11",
    name: "Recovery Codes.txt",
    category: "document",
    sizeBytes: 4_096,
    uploadedAt: "Nov 25, 2026",
    encrypted: true,
  },
  {
    id: "file-12",
    name: "Design Assets.zip",
    category: "archive",
    sizeBytes: 8_388_608,
    uploadedAt: "Nov 22, 2026",
    encrypted: true,
  },
];

export const sampleActivity: ActivityItem[] = [
  {
    id: "activity-01",
    type: "upload",
    title: "Uploaded Q4 Financial Report.pdf",
    description: "Encrypted with AES-256-GCM and signed before upload.",
    timestamp: "2 hours ago",
    device: "Chrome · Windows",
  },
  {
    id: "activity-02",
    type: "download",
    title: "Downloaded Passport Scan.png",
    description: "Signature and SHA3-256 digest verified successfully.",
    timestamp: "5 hours ago",
    device: "Chrome · Windows",
  },
  {
    id: "activity-03",
    type: "security",
    title: "New sign-in detected",
    description: "Sign-in from a new browser session.",
    timestamp: "Yesterday at 09:14",
    device: "Safari · macOS",
  },
  {
    id: "activity-04",
    type: "upload",
    title: "Uploaded Project Source.zip",
    description: "Encrypted with a unique per-file AES key.",
    timestamp: "Yesterday at 18:40",
    device: "Chrome · Windows",
  },
  {
    id: "activity-05",
    type: "key",
    title: "RSA key pair created",
    description: "Private keys were generated in the browser and never uploaded.",
    timestamp: "Dec 10, 2026",
    device: "Chrome · Windows",
  },
  {
    id: "activity-06",
    type: "delete",
    title: "Deleted Old Budget.xlsx",
    description: "Encrypted file and metadata removed from the vault.",
    timestamp: "Dec 9, 2026",
    device: "Chrome · Windows",
  },
  {
    id: "activity-07",
    type: "download",
    title: "Downloaded Family Photo.jpg",
    description: "Integrity check passed.",
    timestamp: "Dec 8, 2026",
    device: "Firefox · Windows",
  },
  {
    id: "activity-08",
    type: "login",
    title: "Signed in successfully",
    description: "Password verified using Argon2id.",
    timestamp: "Dec 7, 2026",
    device: "Chrome · Windows",
  },
  {
    id: "activity-09",
    type: "security",
    title: "Failed sign-in attempt blocked",
    description: "Three incorrect password attempts from an unknown device.",
    timestamp: "Dec 6, 2026",
    device: "Unknown device",
  },
  {
    id: "activity-10",
    type: "upload",
    title: "Uploaded Tax Return 2025.pdf",
    description: "Digital signature attached with RSA-PSS.",
    timestamp: "Dec 6, 2026",
    device: "Chrome · Windows",
  },
];

export const securityAlgorithms: SecurityAlgorithm[] = [
  {
    id: "password-hashing",
    purpose: "Password hashing",
    name: "Argon2id",
    description:
      "Stores account passwords as slow, memory-hard hashes with a unique salt. The plain password is never saved.",
    location: "Server",
    status: "Planned",
  },
  {
    id: "file-encryption",
    purpose: "File encryption",
    name: "AES-256-GCM",
    description:
      "Encrypts each file with a fresh 256-bit key and an authentication tag that detects tampering.",
    location: "Browser",
    status: "Planned",
  },
  {
    id: "key-protection",
    purpose: "Key protection",
    name: "RSA-OAEP",
    description:
      "Wraps each file's AES key with the user's RSA public key so only their private key can unwrap it.",
    location: "Browser",
    status: "Planned",
  },
  {
    id: "file-digest",
    purpose: "File digest",
    name: "SHA3-256",
    description:
      "Creates a 256-bit fingerprint of the encrypted file. Any change to the bytes changes the digest.",
    location: "Browser",
    status: "Planned",
  },
  {
    id: "digital-signature",
    purpose: "Digital signature",
    name: "RSA-PSS",
    description:
      "Signs the SHA3-256 digest with the user's private key, proving who uploaded the file.",
    location: "Browser",
    status: "Planned",
  },
  {
    id: "key-exchange",
    purpose: "Key exchange demo",
    name: "Classical Diffie-Hellman",
    description:
      "Shows how two parties can agree on a shared secret over a public channel using finite-field math.",
    location: "Browser + Server demo",
    status: "Planned",
  },
];

export const sampleNotifications = [
  {
    id: "notification-01",
    title: "New sign-in detected",
    description: "Safari on macOS · Yesterday",
  },
  {
    id: "notification-02",
    title: "Vault backup reminder",
    description: "Your encrypted files were last checked 3 days ago.",
  },
  {
    id: "notification-03",
    title: "Upload complete",
    description: "Q4 Financial Report.pdf finished encrypting.",
  },
];
