# Crypto Explorer

An interactive cryptography course in Hebrew and English. Explore the OSI model, four animated network scenarios, 11 lessons, two reviews, and eight practice labs. Follow packets through an isometric network, change playback speed, or switch to the sequence view without leaving the current step.

The public-key simulator lets you edit Diffie–Hellman exponents, compare both parties’ shared secrets, and follow modular exponentiation one bit at a time. A separate RSA example demonstrates encrypting a number with a public key and recovering it with the private key.

## Run locally

From the project folder containing `site/` and `Raw/`, run:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [Crypto Explorer](http://localhost:8000/site/). This URL also enables links to the original lesson files under `Raw/`.

If you cloned the GitHub Pages repository, run the same command from its root and open [localhost:8000](http://localhost:8000/). GitHub Pages serves the site files directly from the root of the `main` branch. The public edition includes the adapted course content and slide references. The original course files are kept in the local project.

## Learning materials

The eleven lessons are adapted from the instructor’s speaker notes. Each topic names its source note numbers. Reviews and labs draw from the supplied summaries and practice materials. The packet inspector computes sample AES-GCM records locally and shows plaintext, transmitted headers and ciphertext, authentication tags, and the recovered bytes. The network itself is a simulation. AES-GCM, SHA-256 and ECDSA demonstrations run locally through Web Crypto. The elementary Diffie–Hellman and RSA examples use small integers for learning. The Protocol Explorer reference was reviewed with REA in an isolated browser profile.
