import { gql } from '@apollo/client';

export const LOGIN = gql`
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      token
      user {
        id email name role country
      }
    }
  }
`;

export const ME = gql`
  query Me {
    me {
      id email name role country
    }
  }
`;

export const GET_RESTAURANTS = gql`
  query GetRestaurants {
    restaurants {
      id name cuisine country imageUrl rating
      menuItems { id name description price category }
    }
  }
`;

export const GET_RESTAURANT = gql`
  query GetRestaurant($id: Int!) {
    restaurant(id: $id) {
      id name cuisine country imageUrl rating
      menuItems { id name description price category }
    }
  }
`;

export const MY_ORDERS = gql`
  query MyOrders {
    myOrders {
      id status totalAmount createdAt
      restaurant { id name cuisine }
      items { id quantity price menuItem { id name price } }
    }
  }
`;

export const ALL_ORDERS = gql`
  query AllOrders {
    allOrders {
      id status totalAmount createdAt
      user { id name email }
      restaurant { id name cuisine }
      items { id quantity price menuItem { id name price } }
    }
  }
`;

export const CREATE_ORDER = gql`
  mutation CreateOrder($input: CreateOrderInput!) {
    createOrder(input: $input) {
      id status totalAmount
      restaurant { name }
      items { quantity price menuItem { name } }
    }
  }
`;

export const CANCEL_ORDER = gql`
  mutation CancelOrder($id: Int!) {
    cancelOrder(id: $id) {
      id status
    }
  }
`;

export const MY_PAYMENT_METHODS = gql`
  query MyPaymentMethods {
    myPaymentMethods {
      id type label last4 isDefault userId
    }
  }
`;

export const ADD_PAYMENT_METHOD = gql`
  mutation AddPaymentMethod($input: CreatePaymentMethodInput!) {
    addPaymentMethod(input: $input) {
      id type label last4 isDefault
    }
  }
`;

export const UPDATE_PAYMENT_METHOD = gql`
  mutation UpdatePaymentMethod($id: Int!, $input: UpdatePaymentMethodInput!) {
    updatePaymentMethod(id: $id, input: $input) {
      id type label last4 isDefault
    }
  }
`;

export const DELETE_PAYMENT_METHOD = gql`
  mutation DeletePaymentMethod($id: Int!) {
    deletePaymentMethod(id: $id)
  }
`;
