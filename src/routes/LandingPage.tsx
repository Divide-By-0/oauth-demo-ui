// src/LandingPage.tsx
import React, { useState, CSSProperties, useEffect } from "react";
import { Outlet, Link, useNavigate } from "react-router-dom";
import { useAppState, PageState } from "../StateContext";
import { Button, Grid, Tab, TabList, Tabs, Typography } from "@mui/joy";
import { styles } from "./styles";

const emailRegex = /^[A-Za-z0-9._+%-]{1,64}@gmail\.com$/i;
const validUsername = /^[A-Za-z0-9_.-]{1,60}$/;

const LandingPage: React.FC = () => {
  // const [email, setEmail] = useState<string>('');
  // const [username, setUsername] = useState<string>('');
  const [selectedOption, setSelectedOption] = useState<
    "signup" | "signin" | null
  >(`signup`);
  const [isFilled, setIsFilled] = useState<boolean>(false);
  const {
    userEmailAddr,
    setUserEmailAddr,
    username,
    setUsername,
    pageState,
    setPageState,
    oauthClient,
    setOauthClient,
    requestId,
    setRequestId,
  } = useAppState();
  const navigate = useNavigate();

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUserEmailAddr(e.target.value.trim().toLowerCase());
  };

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUsername(e.target.value);
  };

  const handleOptionClick = (option: "signup" | "signin") => {
    setSelectedOption(option);
  };

  useEffect(() => {
    setSelectedOption("signup");
    setUserEmailAddr("");
    setUsername("");
  }, []);

  const [error, setError] = useState("");
  const handleNextClick = async () => {
    if (isFilled) return;
    setIsFilled(true);
    setError("");
    try {
      const response = await fetch(process.env.REACT_APP_RELAYER_HOST + "/api/isAccountCreated", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({email_addr: userEmailAddr})
      });
      const exists = await response.json();
      if (!response.ok || typeof exists !== "boolean") throw new Error();
      if (!exists && selectedOption === "signin") {
        setError("Sign up first to create a wallet on this deployment.");
        return;
      }
      const id = await oauthClient.setup(userEmailAddr, exists ? null : username, null, [[10, "TEST"]]);
      if (!Number.isInteger(id) || id <= 0) throw new Error();
      setRequestId(id);
      setPageState(PageState.waiting);
    } catch {
      setError("Could not start the email request. Refresh this page before retrying.");
    } finally {
      setIsFilled(false);
    }
  };

  useEffect(() => {
    if (pageState === PageState.waiting || pageState === PageState.send) {
      navigate("/send");
    }
  }, [pageState]);

  const isFormValid = () => {
    if (selectedOption === "signup") {
      return userEmailAddr !== "" && emailRegex.test(userEmailAddr) && validUsername.test(username);
    } else {
      return userEmailAddr !== "" && emailRegex.test(userEmailAddr);
    }
  };

  // const styles: { [key: string]: CSSProperties } = {
  //   container: {
  //     display: 'flex',
  //     flexDirection: 'column',
  //     alignItems: 'center',
  //     justifyContent: 'center',
  //     height: '100vh',
  //     backgroundColor: '#f0f0f0',
  //   },
  //   title: {
  //     marginBottom: '20px',
  //   },
  //   input: {
  //     padding: '10px',
  //     fontSize: '16px',
  //     marginBottom: '10px',
  //     borderRadius: '5px',
  //     border: '1px solid #ccc',
  //   },
  //   button: {
  //     padding: '10px 20px',
  //     fontSize: '16px',
  //     borderRadius: '5px',
  //     border: 'none',
  //     backgroundColor: '#007bff',
  //     color: '#fff',
  //     cursor: 'pointer',
  //     margin: '5px',

  //   },
  //   inactiveButton: {
  //     backgroundColor: '#cccccc',
  //   },
  //   disabledButton: {
  //     backgroundColor: '#cccccc',
  //     cursor: 'not-allowed',
  //   },
  //   link: {
  //     color: '#fff',
  //     textDecoration: 'none',
  //   },
  // };

  return (
    <Grid
      container
      style={{ background: "#F3F4F6", height: "100vh", width: "100vw" }}
      justifyContent={"center"}
      alignItems={"center"}
    >
      <Grid
        container
        spacing={4}
        style={{
          width: "900px",
          maxWidth: "90vw",
          height: "500px",
          overflowY: "auto",
          maxHeight: "85vh",
          border: "1px solid #E4E4E7",
          borderRadius: 8,
          background: "white",
          padding: "1rem",
        }}
      >
        <Grid xs={12}>
          <div style={styles.deprecationBanner}>
            Base Sepolia testnet · Gmail only. Sign up for a new demo wallet.
            Previous wallets stay on the old contracts. Use test tokens only.
          </div>
        </Grid>
        <Grid xs={12}>
          <Typography textAlign={"center"} level="h2">
            Email OAuth Demo
          </Typography>
        </Grid>
        <Grid container xs={12}>
          <Grid xs={12}>
            <Tabs
              defaultValue={"signup"}
              onChange={(event, value) =>
                setSelectedOption(value as "signup" | "signin" | null)
              }
            >
              <TabList tabFlex={1}>
                <Tab value="signup">Sign-up</Tab>
                <Tab value="signin">Sign-in</Tab>
              </TabList>
            </Tabs>
          </Grid>
          {/* <Grid xs={6}>
            <Button
              style={styles.button}
              fullWidth
              onClick={() => handleOptionClick("signup")}
              disabled={selectedOption === "signup"}
            >
              Sign-up
            </Button>
          </Grid>
          <Grid xs={6}>
            <Button
              style={styles.button}
              fullWidth
              onClick={() => handleOptionClick("signin")}
              disabled={selectedOption === "signin"}
            >
              Sign-in
            </Button>
          </Grid> */}
        </Grid>
        <Grid container spacing={0} xs={12}>
          <Grid xs={12}>
            <input
              type="email"
              placeholder="Your Gmail address"
              value={userEmailAddr}
              onChange={handleEmailChange}
              style={styles.input}
            />
          </Grid>
          <Grid xs={12}>
            {selectedOption === "signup" && (
              <input
                type="text"
                placeholder="Username (letters, numbers, dots, – or _)"
                value={username}
                onChange={handleUsernameChange}
                style={styles.input}
              />
            )}
          </Grid>
        </Grid>
        <Grid xs={12}>
          <Button
            onClick={handleNextClick}
            style={styles.button}
            fullWidth
            disabled={isFilled || !isFormValid()}
          >
            {isFilled ? "Checking…" : "Next"}
          </Button>
          {error && <p role="alert">{error}</p>}
        </Grid>
      </Grid>
    </Grid>
  );
};

export default LandingPage;
