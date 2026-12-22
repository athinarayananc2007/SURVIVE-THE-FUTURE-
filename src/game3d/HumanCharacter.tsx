import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getCityTextures } from './textures';

export type CharacterAnimState = 'idle' | 'walk' | 'run' | 'jump' | 'talk';

interface HumanCharacterProps {
  shirtColor?: string;
  pantsColor?: string;
  hairColor?: string;
  skinColor?: string;
  accentColor?: string;
  scale?: number;
  hasGlasses?: boolean;
  hairStyle?: 'short' | 'parted' | 'long' | 'bun';
  outfit?: 'jacket' | 'blazer' | 'casual';
  animState?: CharacterAnimState;
  speedRatio?: number;
}

/**
 * Anatomically proportioned organic 3D human character built from sculpted
 * capsules, spheres, and tapered cylinders with PBR skin & fabric materials
 * and smooth procedural idle / walk / run / jump / talk animations.
 */
export const HumanCharacter: React.FC<HumanCharacterProps> = ({
  shirtColor = '#2A4D7C',
  pantsColor = '#272E3B',
  hairColor = '#241B15',
  skinColor = '#D9B193',
  accentColor = '#3B82F6',
  scale = 1,
  hasGlasses = false,
  hairStyle = 'short',
  outfit = 'jacket',
  animState = 'idle',
  speedRatio = 0,
}) => {
  const textures = useMemo(() => getCityTextures(), []);
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const chestRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftForeArmRef = useRef<THREE.Group>(null);
  const rightForeArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftShinRef = useRef<THREE.Group>(null);
  const rightShinRef = useRef<THREE.Group>(null);
  const phaseRef = useRef(0);

  const eyeColor = '#2B3A4A';
  const shoeColor = outfit === 'blazer' ? '#1E1A18' : '#252930';
  const innerShirtColor = outfit === 'blazer' ? '#F3F4F6' : '#DCE2EA';

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const freq =
      animState === 'run'
        ? 11.2
        : animState === 'walk'
          ? 6.9
          : animState === 'talk'
            ? 3.2
            : 1.65;
    phaseRef.current += dt * freq;
    const t = phaseRef.current;
    const lerpRate = Math.min(1, dt * 12);

    if (
      !bodyRef.current ||
      !leftLegRef.current ||
      !rightLegRef.current ||
      !leftArmRef.current ||
      !rightArmRef.current
    ) {
      return;
    }

    if (animState === 'jump') {
      bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, 0.96, lerpRate);
      bodyRef.current.rotation.x = THREE.MathUtils.lerp(bodyRef.current.rotation.x, 0.1, lerpRate);

      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, -0.55, lerpRate);
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0.35, lerpRate);
      if (leftShinRef.current) leftShinRef.current.rotation.x = THREE.MathUtils.lerp(leftShinRef.current.rotation.x, 0.78, lerpRate);
      if (rightShinRef.current) rightShinRef.current.rotation.x = THREE.MathUtils.lerp(rightShinRef.current.rotation.x, 0.45, lerpRate);

      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, -0.7, lerpRate);
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, -0.58, lerpRate);
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, 0.24, lerpRate);
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, -0.24, lerpRate);
      if (leftForeArmRef.current) leftForeArmRef.current.rotation.x = THREE.MathUtils.lerp(leftForeArmRef.current.rotation.x, -0.45, lerpRate);
      if (rightForeArmRef.current) rightForeArmRef.current.rotation.x = THREE.MathUtils.lerp(rightForeArmRef.current.rotation.x, -0.45, lerpRate);
      return;
    }

    if (animState === 'walk' || animState === 'run') {
      const stride = animState === 'run' ? 0.85 : 0.48;
      const armSwing = animState === 'run' ? 0.88 : 0.38;
      const lean = animState === 'run' ? 0.14 : 0.035;
      const bounce = animState === 'run' ? 0.06 : 0.028;
      const mult = Math.max(0.45, Math.min(1.1, speedRatio || 1));
      const s = Math.sin(t);
      const c = Math.cos(t);

      bodyRef.current.position.y = THREE.MathUtils.lerp(
        bodyRef.current.position.y,
        0.92 + Math.abs(c) * bounce * mult,
        lerpRate
      );
      bodyRef.current.rotation.x = THREE.MathUtils.lerp(bodyRef.current.rotation.x, lean * mult, lerpRate);
      bodyRef.current.rotation.y = THREE.MathUtils.lerp(bodyRef.current.rotation.y, -s * 0.055 * mult, lerpRate);
      if (chestRef.current) {
        chestRef.current.rotation.y = THREE.MathUtils.lerp(chestRef.current.rotation.y, s * 0.09 * mult, lerpRate);
      }

      leftLegRef.current.rotation.x = s * stride * mult;
      rightLegRef.current.rotation.x = -s * stride * mult;

      if (leftShinRef.current) {
        leftShinRef.current.rotation.x = Math.max(0, -c) * (animState === 'run' ? 0.92 : 0.42) * mult;
      }
      if (rightShinRef.current) {
        rightShinRef.current.rotation.x = Math.max(0, c) * (animState === 'run' ? 0.92 : 0.42) * mult;
      }

      leftArmRef.current.rotation.x = -s * armSwing * mult;
      rightArmRef.current.rotation.x = s * armSwing * mult;
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, 0.1, lerpRate);
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, -0.1, lerpRate);

      if (leftForeArmRef.current) {
        leftForeArmRef.current.rotation.x = animState === 'run' ? -0.95 : -0.22 - Math.max(0, -s) * 0.18;
      }
      if (rightForeArmRef.current) {
        rightForeArmRef.current.rotation.x = animState === 'run' ? -0.95 : -0.22 - Math.max(0, s) * 0.18;
      }
      if (headRef.current) {
        headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, s * 0.035, lerpRate);
      }
      return;
    }

    if (animState === 'talk') {
      const breathe = Math.sin(t * 0.5) * 0.012;
      bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, 0.92 + breathe, lerpRate);
      bodyRef.current.rotation.x = THREE.MathUtils.lerp(bodyRef.current.rotation.x, 0.02, lerpRate);
      if (chestRef.current) chestRef.current.rotation.y = Math.sin(t * 0.6) * 0.04;

      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, -0.45 + Math.sin(t) * 0.18, lerpRate);
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, -0.52 + Math.cos(t * 1.1) * 0.22, lerpRate);
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, 0.16, lerpRate);
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, -0.16, lerpRate);
      if (leftForeArmRef.current) leftForeArmRef.current.rotation.x = THREE.MathUtils.lerp(leftForeArmRef.current.rotation.x, -0.75 + Math.sin(t * 1.4) * 0.15, lerpRate);
      if (rightForeArmRef.current) rightForeArmRef.current.rotation.x = THREE.MathUtils.lerp(rightForeArmRef.current.rotation.x, -0.82 + Math.cos(t * 1.3) * 0.15, lerpRate);
      if (headRef.current) {
        headRef.current.rotation.x = Math.sin(t * 1.2) * 0.06;
        headRef.current.rotation.y = Math.sin(t * 0.7) * 0.08;
      }
      return;
    }

    // Idle breathing + subtle weight shift
    const breathe = Math.sin(t) * 0.011;
    bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, 0.92 + breathe, lerpRate);
    bodyRef.current.rotation.x = THREE.MathUtils.lerp(bodyRef.current.rotation.x, 0, lerpRate);
    bodyRef.current.rotation.y = THREE.MathUtils.lerp(bodyRef.current.rotation.y, 0, lerpRate);
    if (chestRef.current) chestRef.current.rotation.y = THREE.MathUtils.lerp(chestRef.current.rotation.y, Math.sin(t * 0.5) * 0.02, lerpRate);

    leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0, lerpRate);
    rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0, lerpRate);
    if (leftShinRef.current) leftShinRef.current.rotation.x = THREE.MathUtils.lerp(leftShinRef.current.rotation.x, 0.03, lerpRate);
    if (rightShinRef.current) rightShinRef.current.rotation.x = THREE.MathUtils.lerp(rightShinRef.current.rotation.x, 0.03, lerpRate);

    leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, Math.sin(t * 0.7) * 0.025, lerpRate);
    rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, -Math.sin(t * 0.7) * 0.025, lerpRate);
    leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, 0.11 + breathe * 0.7, lerpRate);
    rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, -0.11 - breathe * 0.7, lerpRate);
    if (leftForeArmRef.current) leftForeArmRef.current.rotation.x = THREE.MathUtils.lerp(leftForeArmRef.current.rotation.x, -0.16, lerpRate);
    if (rightForeArmRef.current) rightForeArmRef.current.rotation.x = THREE.MathUtils.lerp(rightForeArmRef.current.rotation.x, -0.16, lerpRate);
    if (headRef.current) {
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, 0, lerpRate);
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, Math.sin(t * 0.4) * 0.05, lerpRate);
    }
  });

  return (
    <group ref={rootRef} scale={[scale, scale, scale]}>
      {/* Pelvis / Hip Pivot */}
      <group ref={bodyRef} position={[0, 0.92, 0]}>
        {/* Sculpted Pelvis & Waist */}
        <mesh castShadow receiveShadow position={[0, 0.01, 0]} scale={[1.15, 0.85, 0.78]}>
          <sphereGeometry args={[0.165, 16, 12]} />
          <meshStandardMaterial
            color={pantsColor}
            bumpMap={textures.fabric.bumpMap}
            bumpScale={0.008}
            roughness={0.86}
          />
        </mesh>

        {/* Belt */}
        <mesh position={[0, 0.1, 0]} scale={[1.12, 1, 0.76]}>
          <cylinderGeometry args={[0.156, 0.162, 0.045, 18]} />
          <meshStandardMaterial color="#2D221C" roughness={0.5} metalness={0.15} />
        </mesh>
        {/* Belt Buckle */}
        <mesh position={[0, 0.1, 0.125]}>
          <boxGeometry args={[0.045, 0.036, 0.012]} />
          <meshStandardMaterial color="#B5BCC6" roughness={0.25} metalness={0.85} />
        </mesh>

        {/* Upper Torso Group */}
        <group ref={chestRef} position={[0, 0.12, 0]}>
          {/* Natural tapered waist to chest */}
          <mesh castShadow receiveShadow position={[0, 0.22, 0]} scale={[1.18, 1, 0.76]}>
            <cylinderGeometry args={[0.18, 0.152, 0.46, 18]} />
            <meshStandardMaterial
              color={shirtColor}
              bumpMap={textures.fabric.bumpMap}
              bumpScale={0.01}
              roughness={0.84}
            />
          </mesh>

          {/* Rounded shoulder mass */}
          <mesh castShadow receiveShadow position={[0, 0.43, 0]} scale={[1.28, 0.56, 0.72]}>
            <sphereGeometry args={[0.182, 18, 12]} />
            <meshStandardMaterial
              color={shirtColor}
              bumpMap={textures.fabric.bumpMap}
              bumpScale={0.01}
              roughness={0.84}
            />
          </mesh>

          {/* Inner shirt / collar V-neck detail */}
          <mesh position={[0, 0.41, 0.118]} scale={[0.9, 1, 0.35]}>
            <cylinderGeometry args={[0.075, 0.048, 0.22, 12]} />
            <meshStandardMaterial color={innerShirtColor} roughness={0.85} />
          </mesh>

          {/* Subtle blazer/jacket lapels */}
          <mesh position={[0.068, 0.39, 0.124]} rotation={[0.08, 0, -0.22]}>
            <boxGeometry args={[0.046, 0.22, 0.025]} />
            <meshStandardMaterial color={shirtColor} roughness={0.78} />
          </mesh>
          <mesh position={[-0.068, 0.39, 0.124]} rotation={[0.08, 0, 0.22]}>
            <boxGeometry args={[0.046, 0.22, 0.025]} />
            <meshStandardMaterial color={shirtColor} roughness={0.78} />
          </mesh>

          {/* Subtle accent tie / lanyard / scarf */}
          {outfit === 'blazer' && (
            <mesh position={[0, 0.31, 0.138]}>
              <boxGeometry args={[0.032, 0.24, 0.012]} />
              <meshStandardMaterial color={accentColor} roughness={0.62} />
            </mesh>
          )}

          {/* Sculpted Neck, Head & Face */}
          <group ref={headRef} position={[0, 0.5, 0]}>
            {/* Neck */}
            <mesh castShadow position={[0, 0.045, 0]}>
              <cylinderGeometry args={[0.056, 0.066, 0.12, 14]} />
              <meshStandardMaterial color={skinColor} roughness={0.62} />
            </mesh>

            {/* Cranium */}
            <mesh castShadow receiveShadow position={[0, 0.2, 0]} scale={[0.9, 1.08, 0.96]}>
              <sphereGeometry args={[0.13, 24, 20]} />
              <meshStandardMaterial color={skinColor} roughness={0.58} metalness={0.02} />
            </mesh>

            {/* Subtle jaw taper */}
            <mesh castShadow position={[0, 0.14, 0.022]} scale={[0.78, 0.65, 0.78]}>
              <sphereGeometry args={[0.105, 16, 12]} />
              <meshStandardMaterial color={skinColor} roughness={0.58} />
            </mesh>

            {/* Ears */}
            <mesh position={[0.115, 0.19, -0.005]} scale={[0.35, 0.85, 0.55]}>
              <sphereGeometry args={[0.04, 10, 10]} />
              <meshStandardMaterial color={skinColor} roughness={0.64} />
            </mesh>
            <mesh position={[-0.115, 0.19, -0.005]} scale={[0.35, 0.85, 0.55]}>
              <sphereGeometry args={[0.04, 10, 10]} />
              <meshStandardMaterial color={skinColor} roughness={0.64} />
            </mesh>

            {/* Sculpted Nose */}
            <mesh position={[0, 0.18, 0.122]} rotation={[0.25, 0, 0]}>
              <coneGeometry args={[0.017, 0.052, 8]} />
              <meshStandardMaterial color={skinColor} roughness={0.56} />
            </mesh>

            {/* Eyes (sclera + iris) */}
            <group position={[0, 0.215, 0.106]}>
              <mesh position={[0.042, 0, 0]}>
                <sphereGeometry args={[0.016, 10, 10]} />
                <meshStandardMaterial color="#F8FAFC" roughness={0.22} />
              </mesh>
              <mesh position={[0.042, 0, 0.011]}>
                <sphereGeometry args={[0.009, 8, 8]} />
                <meshStandardMaterial color={eyeColor} roughness={0.12} />
              </mesh>
              <mesh position={[-0.042, 0, 0]}>
                <sphereGeometry args={[0.016, 10, 10]} />
                <meshStandardMaterial color="#F8FAFC" roughness={0.22} />
              </mesh>
              <mesh position={[-0.042, 0, 0.011]}>
                <sphereGeometry args={[0.009, 8, 8]} />
                <meshStandardMaterial color={eyeColor} roughness={0.12} />
              </mesh>
              {/* Eyebrows */}
              <mesh position={[0.042, 0.025, 0.004]} rotation={[0, 0, -0.08]}>
                <boxGeometry args={[0.036, 0.007, 0.008]} />
                <meshStandardMaterial color={hairColor} roughness={0.9} />
              </mesh>
              <mesh position={[-0.042, 0.025, 0.004]} rotation={[0, 0, 0.08]}>
                <boxGeometry args={[0.036, 0.007, 0.008]} />
                <meshStandardMaterial color={hairColor} roughness={0.9} />
              </mesh>
            </group>

            {/* Subtle natural lips */}
            <mesh position={[0, 0.142, 0.108]} scale={[1.35, 0.38, 0.5]}>
              <sphereGeometry args={[0.019, 10, 8]} />
              <meshStandardMaterial color="#A96E64" roughness={0.5} />
            </mesh>

            {/* Layered Hair Styles */}
            <mesh castShadow position={[0, 0.235, -0.012]} scale={[0.96, 0.9, 1.02]}>
              <sphereGeometry args={[0.132, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
              <meshStandardMaterial color={hairColor} roughness={0.82} />
            </mesh>
            <mesh castShadow position={[0, 0.21, -0.068]} scale={[0.94, 0.92, 0.7]}>
              <sphereGeometry args={[0.122, 16, 12]} />
              <meshStandardMaterial color={hairColor} roughness={0.82} />
            </mesh>
            {hairStyle === 'parted' && (
              <mesh castShadow position={[0.035, 0.305, 0.055]} rotation={[0.18, 0.2, -0.25]} scale={[1.3, 0.45, 0.75]}>
                <sphereGeometry args={[0.068, 12, 10]} />
                <meshStandardMaterial color={hairColor} roughness={0.8} />
              </mesh>
            )}
            {hairStyle === 'long' && (
              <>
                <mesh castShadow position={[0, 0.1, -0.095]} scale={[1.05, 1.25, 0.42]}>
                  <capsuleGeometry args={[0.095, 0.14, 8, 14]} />
                  <meshStandardMaterial color={hairColor} roughness={0.82} />
                </mesh>
                <mesh castShadow position={[0.098, 0.12, -0.025]} rotation={[0, 0, 0.1]}>
                  <capsuleGeometry args={[0.036, 0.18, 6, 10]} />
                  <meshStandardMaterial color={hairColor} roughness={0.82} />
                </mesh>
                <mesh castShadow position={[-0.098, 0.12, -0.025]} rotation={[0, 0, -0.1]}>
                  <capsuleGeometry args={[0.036, 0.18, 6, 10]} />
                  <meshStandardMaterial color={hairColor} roughness={0.82} />
                </mesh>
              </>
            )}
            {hairStyle === 'bun' && (
              <mesh castShadow position={[0, 0.24, -0.155]}>
                <sphereGeometry args={[0.064, 14, 12]} />
                <meshStandardMaterial color={hairColor} roughness={0.8} />
              </mesh>
            )}

            {/* Slim metallic glasses */}
            {hasGlasses && (
              <group position={[0, 0.214, 0.126]}>
                <mesh position={[0.042, 0, 0]}>
                  <torusGeometry args={[0.026, 0.0032, 6, 18]} />
                  <meshStandardMaterial color="#1F2937" metalness={0.8} roughness={0.25} />
                </mesh>
                <mesh position={[-0.042, 0, 0]}>
                  <torusGeometry args={[0.026, 0.0032, 6, 18]} />
                  <meshStandardMaterial color="#1F2937" metalness={0.8} roughness={0.25} />
                </mesh>
                <mesh position={[0, 0.002, 0]}>
                  <boxGeometry args={[0.032, 0.004, 0.004]} />
                  <meshStandardMaterial color="#1F2937" metalness={0.8} roughness={0.25} />
                </mesh>
              </group>
            )}
          </group>

          {/* Left Arm */}
          <group ref={leftArmRef} position={[0.255, 0.42, 0]}>
            <mesh castShadow position={[0, -0.135, 0]}>
              <capsuleGeometry args={[0.056, 0.2, 6, 12]} />
              <meshStandardMaterial
                color={shirtColor}
                bumpMap={textures.fabric.bumpMap}
                bumpScale={0.009}
                roughness={0.84}
              />
            </mesh>
            <group ref={leftForeArmRef} position={[0, -0.29, 0]}>
              <mesh castShadow position={[0, -0.12, 0]}>
                <capsuleGeometry args={[0.046, 0.19, 6, 12]} />
                <meshStandardMaterial
                  color={shirtColor}
                  bumpMap={textures.fabric.bumpMap}
                  bumpScale={0.009}
                  roughness={0.84}
                />
              </mesh>
              {/* Wrist & sculpted hand */}
              <mesh castShadow position={[0, -0.265, 0.008]} scale={[0.82, 1.15, 0.62]}>
                <sphereGeometry args={[0.045, 10, 10]} />
                <meshStandardMaterial color={skinColor} roughness={0.62} />
              </mesh>
            </group>
          </group>

          {/* Right Arm */}
          <group ref={rightArmRef} position={[-0.255, 0.42, 0]}>
            <mesh castShadow position={[0, -0.135, 0]}>
              <capsuleGeometry args={[0.056, 0.2, 6, 12]} />
              <meshStandardMaterial
                color={shirtColor}
                bumpMap={textures.fabric.bumpMap}
                bumpScale={0.009}
                roughness={0.84}
              />
            </mesh>
            <group ref={rightForeArmRef} position={[0, -0.29, 0]}>
              <mesh castShadow position={[0, -0.12, 0]}>
                <capsuleGeometry args={[0.046, 0.19, 6, 12]} />
                <meshStandardMaterial
                  color={shirtColor}
                  bumpMap={textures.fabric.bumpMap}
                  bumpScale={0.009}
                  roughness={0.84}
                />
              </mesh>
              <mesh castShadow position={[0, -0.265, 0.008]} scale={[0.82, 1.15, 0.62]}>
                <sphereGeometry args={[0.045, 10, 10]} />
                <meshStandardMaterial color={skinColor} roughness={0.62} />
              </mesh>
            </group>
          </group>
        </group>

        {/* Left Leg */}
        <group ref={leftLegRef} position={[0.105, -0.04, 0]}>
          <mesh castShadow receiveShadow position={[0, -0.2, 0]}>
            <capsuleGeometry args={[0.074, 0.29, 6, 12]} />
            <meshStandardMaterial
              color={pantsColor}
              bumpMap={textures.fabric.bumpMap}
              bumpScale={0.008}
              roughness={0.86}
            />
          </mesh>
          <group ref={leftShinRef} position={[0, -0.43, 0]}>
            <mesh castShadow receiveShadow position={[0, -0.19, 0]}>
              <capsuleGeometry args={[0.058, 0.29, 6, 12]} />
              <meshStandardMaterial
                color={pantsColor}
                bumpMap={textures.fabric.bumpMap}
                bumpScale={0.008}
                roughness={0.86}
              />
            </mesh>
            {/* Contoured Shoe */}
            <group position={[0, -0.395, 0.042]}>
              <mesh castShadow receiveShadow scale={[0.92, 0.6, 1.55]}>
                <sphereGeometry args={[0.068, 12, 10]} />
                <meshStandardMaterial color={shoeColor} roughness={0.48} metalness={0.08} />
              </mesh>
              <mesh position={[0, -0.032, 0]} scale={[0.96, 1, 1.02]}>
                <boxGeometry args={[0.118, 0.024, 0.21]} />
                <meshStandardMaterial color="#D6D3CD" roughness={0.78} />
              </mesh>
            </group>
          </group>
        </group>

        {/* Right Leg */}
        <group ref={rightLegRef} position={[-0.105, -0.04, 0]}>
          <mesh castShadow receiveShadow position={[0, -0.2, 0]}>
            <capsuleGeometry args={[0.074, 0.29, 6, 12]} />
            <meshStandardMaterial
              color={pantsColor}
              bumpMap={textures.fabric.bumpMap}
              bumpScale={0.008}
              roughness={0.86}
            />
          </mesh>
          <group ref={rightShinRef} position={[0, -0.43, 0]}>
            <mesh castShadow receiveShadow position={[0, -0.19, 0]}>
              <capsuleGeometry args={[0.058, 0.29, 6, 12]} />
              <meshStandardMaterial
                color={pantsColor}
                bumpMap={textures.fabric.bumpMap}
                bumpScale={0.008}
                roughness={0.86}
              />
            </mesh>
            <group position={[0, -0.395, 0.042]}>
              <mesh castShadow receiveShadow scale={[0.92, 0.6, 1.55]}>
                <sphereGeometry args={[0.068, 12, 10]} />
                <meshStandardMaterial color={shoeColor} roughness={0.48} metalness={0.08} />
              </mesh>
              <mesh position={[0, -0.032, 0]} scale={[0.96, 1, 1.02]}>
                <boxGeometry args={[0.118, 0.024, 0.21]} />
                <meshStandardMaterial color="#D6D3CD" roughness={0.78} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
