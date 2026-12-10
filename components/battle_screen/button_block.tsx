import { ConsumableType } from '@/store/items_strore';
import React, { useState } from 'react'
import { View, TouchableOpacity, ImageBackground, Text, StyleSheet } from 'react-native'
const buttonOrange = require('../../assets/buttons/orange_button_01(small).png')
const buttonDisabled = require('../../assets/buttons/orange_button_01(small_disabled).png')

interface ButtonBlockProps {
    isActiveTurn: boolean;
    isItemsActive: boolean;
    activeConsumbles: ConsumableType[];
    callbacks: {
        handleAttackPress: () => void;
        handleDefensePress: () => void; 
        handleEvasionPress: () => void;
        handleStandPress: () => void;
        handleHealthPress: () => void;
        handleRetreatPress: () => void;
        handleItemsPress: () => void;
    };
}

export default function ButtonBlock({ isActiveTurn, isItemsActive, activeConsumbles, callbacks }: ButtonBlockProps) {

    return (
        <View style={styles.absoluteContainer}>
                        <View style={styles.buttonContainer}>
                            {isItemsActive ? <View style={styles.buttonView}>

                                <TouchableOpacity style={isActiveTurn ? styles.buttonDisable : styles.button}
                                    disabled={isActiveTurn}
                                    onPress={callbacks.handleHealthPress}
                                >
                                    <ImageBackground
                                        source={isActiveTurn ? buttonDisabled : buttonOrange}
                                        style={[styles.buttonBackground, {
                                            marginLeft: 80
                                        }]}
                                    >
                                        <Text style={styles.buttonText}>HEALTH</Text>
                                    </ImageBackground>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.button, {
                                        marginLeft: 120
                                    }]}
                                    disabled={isActiveTurn}
                                    // onPress={callbacks.handleAttackPress}
                                >
                                    <ImageBackground
                                        source={isActiveTurn ? buttonDisabled : buttonOrange}
                                        style={styles.buttonBackground}
                                    >
                                        <Text style={styles.buttonText}>ATTACK</Text>
                                    </ImageBackground>
                                </TouchableOpacity >
                                <TouchableOpacity
                                    style={[styles.button, { marginLeft: 150 }]}
                                    disabled={isActiveTurn}
                                    onPress={callbacks.handleDefensePress}
                                >
                                    <ImageBackground
                                        source={isActiveTurn ? buttonDisabled : buttonOrange}
                                        style={styles.buttonBackground

                                        }
                                    >
                                        <Text style={styles.buttonText}>DEFENSE</Text>
                                    </ImageBackground>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.button, { marginLeft: 120 }]}
                                    disabled={isActiveTurn}
                                    onPress={callbacks.handleEvasionPress}
                                >
                                    <ImageBackground
                                        source={isActiveTurn ? buttonDisabled : buttonOrange}
                                        style={styles.buttonBackground}
                                    >
                                        <Text style={styles.buttonText}>EVASION</Text>
                                    </ImageBackground>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.button,
                                    { marginLeft: 80 }]}
                                    disabled={isActiveTurn}
                                    onPress={callbacks.handleItemsPress}
                                >
                                    <ImageBackground
                                        source={isActiveTurn ? buttonDisabled : buttonOrange}
                                        style={styles.buttonBackground}
                                    >
                                        <Text style={styles.buttonText}>CLOSE</Text>
                                    </ImageBackground>
                                </TouchableOpacity>
                            </View> : <View style={styles.buttonView}>

                                <TouchableOpacity style={true ? styles.buttonDisable : styles.button}
                                    onPress={callbacks.handleAttackPress}
                                    disabled={isActiveTurn}

                                >
                                    <ImageBackground
                                        source={isActiveTurn ? buttonDisabled : buttonOrange}
                                        style={[styles.buttonBackground, {
                                            marginLeft: 80
                                        }]}
                                    >
                                        <Text style={styles.buttonText}>ATTACK</Text>
                                    </ImageBackground>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.button, {
                                        marginLeft: 120
                                    }]}
                                    disabled={isActiveTurn}
                                    onPress={callbacks.handleDefensePress}
                                >
                                    <ImageBackground
                                        source={isActiveTurn ? buttonDisabled : buttonOrange}
                                        style={styles.buttonBackground}
                                    >
                                        <Text style={styles.buttonText}>DEFENSE</Text>
                                    </ImageBackground>
                                </TouchableOpacity >
                                <TouchableOpacity
                                    style={[styles.button, { marginLeft: 150 }]}
                                    disabled={isActiveTurn}
                                    onPress={callbacks.handleStandPress}
                                >
                                    <ImageBackground
                                        source={isActiveTurn ? buttonDisabled : buttonOrange}
                                        style={styles.buttonBackground

                                        }
                                    >
                                        <Text style={styles.buttonText}>STAND</Text>
                                    </ImageBackground>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.button,
                                    { marginLeft: 120 }]}
                                    onPress={callbacks.handleRetreatPress}
                                    disabled={isActiveTurn}
                                >
                                    <ImageBackground
                                        source={isActiveTurn ? buttonDisabled : buttonOrange}
                                        style={styles.buttonBackground}
                                    
                                    >
                                        <Text style={styles.buttonText}>RETREAT</Text>
                                    </ImageBackground>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.button, { marginLeft: 80 }]}
                                    onPress={callbacks.handleItemsPress}
                                    disabled={isActiveTurn}
                                >
                                    <ImageBackground
                                        source={isActiveTurn ? buttonDisabled : buttonOrange}
                                        style={styles.buttonBackground}
                                        onProgress={() => {
                                            callbacks.handleItemsPress()
                                        }}
                                    >
                                        <Text style={styles.buttonText}>ITEMS</Text>
                                    </ImageBackground>
                                </TouchableOpacity>

                            </View>}
                        </View>
                        {isItemsActive ?
                            <View style={styles.characterStatsContainer}>
                                {activeConsumbles.map((item) =>
                                    <View
                                        key={item.id}
                                        style={{
                                            margin: 4
                                        }}
                                    >
                                        <TouchableOpacity
                                            style={{
                                                backgroundColor: 'yellow'
                                            }}
                                        >
                                            <Text >
                                                {item.name}
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                )}
                            </View> : <View></View>
                        }
                    </View>
  )
}
const styles = StyleSheet.create({
    absoluteContainer: {
        width: '100%',    

	},
    buttonContainer: {

	},
	buttonView: {
		gap: 1,
	},
    buttonBackground: {
		width: 182,
		height: 47,
		justifyContent: 'center',
		alignItems: 'center',
		transform: [{scale: 0.8}],
	},
	button: {

	},
	buttonDisable: {

		borderRadius: 4,
		width: 100,
	},
	buttonActive: {
		backgroundColor: 'aquamarine',
	},
	buttonText: {
		textAlign: 'center',
		fontSize: 20,
		fontWeight: 900,
	},
    characterStatsContainer: {
		// flexDirection: 'row',
		// flexWrap: 'wrap',
		// justifyContent: 'center',
		// alignItems: 'center',
		// marginTop: 10,
	},
})
