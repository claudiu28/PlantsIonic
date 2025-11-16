# 🌱 Plants Ionic App

A modern plant care management application built with Ionic React and Node.js/Express backend.

# For picture we can add plants image or user image

One to Many

User:
id: long
username : string
lastName: string
firstName: string
email: string
password: string

Plant:
id: number;
name: string;
description: string;
wateringInterval: number;
isRare: boolean;
lastWatered: string;
createdAt?: string;

# Features

show a list of items (an item having properties of the following types: numeric, string, date, boolean) - plants
add or edit item - plants
authenticate user - user
provide offline support - persist data on the local storage
provide online support - synchronize data to/from a remote location
use external services - send an email using gmais
use local services - camera for plants to take pictures and one new plant, sensors
use animations
