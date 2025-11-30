import React from "react";
import Hero from "../../../components/Client/Hero/Hero";
import AboutCoffee from "../../../components/Client/AboutCoffee/AboutCoffee";
import CustomerReviews from "../../../components/Client/CustomerReviews/CustomerReviews";
import CustomerFeedbackForm from "../../../components/Client/CustomerFeedbackForm/CustomerFeedbackForm";
import Footer from "../../../components/Client/Footer/Footer";

function ClientPage() {
  return (
    <>
      <Hero />
      <AboutCoffee/>
      <CustomerReviews />
      <CustomerFeedbackForm/>
      <Footer />
    </>
  );
}

export default ClientPage;
