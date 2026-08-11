import * as React from "react";

import MailIcon from '@mui/icons-material/Mail';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import GitHubIcon from '@mui/icons-material/GitHub';
import FacebookIcon from '@mui/icons-material/Facebook';

import './SocialNetworks.css';

export default class SocialNetworks extends React.Component {

    constructor(props) {
        super(props);

        this.state = {
            links: [{
                url: 'mailto:cristiancartog.dev@gmail.com',
                icon: <MailIcon/>
            }, {
                url: 'https://www.linkedin.com/in/cristian-cartog-4ba98a66/',
                icon: <LinkedInIcon/>
            }, {
                url: 'https://github.com/cristiancartog',
                icon: <GitHubIcon/>
            }, {
                url: 'https://www.facebook.com/cristian.cartog',
                icon: <FacebookIcon/>
            }]
        }
    }

    render() {
        return (
            <div className="links">
                {this.state.links.map(link => (
                    <a
                        target="_blank"
                        rel="noopener noreferrer"
                        key={link.url}
                        className={'link-link'}
                        href={link.url}
                    >
                        {link.icon}
                    </a>
                ))}
            </div>
        );
    }

}
