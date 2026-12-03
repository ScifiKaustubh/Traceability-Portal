import React from 'react';

import SPCpage from '../components/Spcpage';
import Layout from '../components/Layout';

export default class SPC extends React.Component {
    render() {
        return (
               <Layout><SPCpage/></Layout>
        );
    }
}
