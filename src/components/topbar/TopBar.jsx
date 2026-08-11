import * as React from "react";

import AppBar from "@mui/material/AppBar";

import Toolbar from "@mui/material/Toolbar";

import './TopBar.css';
import SocialNetworks from "./socialnetworks/SocialNetworks";

export default class TopBar extends React.Component {

    render() {
        return (
            <AppBar className="top-bar" position="absolute">
                <Toolbar className="top-bar-header">
                    {/*<LanguagePicker />*/}
                    <SocialNetworks/>
                </Toolbar>
            </AppBar>
        );
    }

}
