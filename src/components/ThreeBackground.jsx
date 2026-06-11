import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import './ThreeBackground.css';

function SlashBlade({ scrollRef }) {
  const group = useRef();
  const lineRef = useRef();

  const geometry = useMemo(() => {
    const points = [new THREE.Vector3(-8, -3, 0), new THREE.Vector3(8, 3, 0)];
    return new THREE.BufferGeometry().setFromPoints(points);
  }, []);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const scroll = scrollRef.current;
    group.current.rotation.z = -0.35 + scroll * 0.8;
    group.current.rotation.y = scroll * 0.5;
    group.current.position.y = scroll * -2;
    if (lineRef.current?.material) {
      lineRef.current.material.opacity = 0.25 + Math.sin(clock.elapsedTime * 2) * 0.15 + scroll * 0.3;
    }
  });

  return (
    <group ref={group}>
      <line ref={lineRef} geometry={geometry}>
        <lineBasicMaterial color="#e8ff00" transparent opacity={0.5} />
      </line>
      <mesh position={[7.6, 2.8, 0]}>
        <boxGeometry args={[0.12, 0.5, 0.04]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[7.3, 2.8, 0]}>
        <torusGeometry args={[0.16, 0.025, 8, 24]} />
        <meshBasicMaterial color="#e8ff00" />
      </mesh>
    </group>
  );
}

function GridPlane({ scrollRef }) {
  const mesh = useRef();

  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const scroll = scrollRef.current;
    mesh.current.rotation.x = -Math.PI / 2 + Math.sin(clock.elapsedTime * 0.15) * 0.02;
    mesh.current.position.z = scroll * 4;
  });

  return (
    <mesh ref={mesh} rotation={[-Math.PI / 2, 0, 0]} position={[0, -4, 0]}>
      <planeGeometry args={[40, 40, 40, 40]} />
      <meshBasicMaterial color="#1a1a1a" wireframe transparent opacity={0.2} />
    </mesh>
  );
}

function Particles({ scrollRef }) {
  const count = 200;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 24;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 16;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 12;
    }
    return arr;
  }, []);

  const ref = useRef();

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = clock.elapsedTime * 0.015 + scrollRef.current * 2;
    ref.current.rotation.x = scrollRef.current * 0.5;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.035} color="#e8ff00" transparent opacity={0.45} sizeAttenuation />
    </points>
  );
}

function CameraRig({ scrollRef }) {
  useFrame(({ camera }) => {
    const scroll = scrollRef.current;
    camera.position.z = 8 - scroll * 3;
    camera.position.y = scroll * 1.5;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

function Scene({ scrollRef }) {
  return (
    <>
      <ambientLight intensity={0.25} />
      <CameraRig scrollRef={scrollRef} />
      <Float speed={1.2} rotationIntensity={0.15} floatIntensity={0.3}>
        <SlashBlade scrollRef={scrollRef} />
      </Float>
      <GridPlane scrollRef={scrollRef} />
      <Particles scrollRef={scrollRef} />
    </>
  );
}

export default function ThreeBackground() {
  const scrollRef = useRef(0);

  useEffect(() => {
    const update = () => {
      const max = document.body.scrollHeight - window.innerHeight;
      scrollRef.current = max > 0 ? window.scrollY / max : 0;
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <div className="three-bg" aria-hidden="true">
      <Canvas camera={{ position: [0, 0, 8], fov: 45 }} dpr={[1, 1.5]}>
        <Scene scrollRef={scrollRef} />
      </Canvas>
    </div>
  );
}
