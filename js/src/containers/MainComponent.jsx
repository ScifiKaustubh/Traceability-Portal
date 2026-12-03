
import React from 'react';
import Layout from '../components/Layout';
import Landingpage from "../components/Landingpage";

export default class MainComponent extends React.Component {
    render() {
        return (
            <Layout>
                <Landingpage />
            </Layout>
        );
    }
}