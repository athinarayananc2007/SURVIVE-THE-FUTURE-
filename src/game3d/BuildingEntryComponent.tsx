import React from 'react';
import { BUILDING_INTERIORS } from '../data/BuildingRegistry';
import { DoorInteractionComponent } from './DoorInteractionComponent';

interface BuildingEntryComponentProps {
  activeBuildingId: string | null;
}

export const BuildingEntryComponent: React.FC<BuildingEntryComponentProps> = ({
  activeBuildingId,
}) => {
  return (
    <group>
      {BUILDING_INTERIORS.map((b) => (
        <DoorInteractionComponent
          key={b.buildingId}
          x={b.doorX}
          z={b.doorZ}
          color={b.accent}
          active={activeBuildingId === b.buildingId}
        />
      ))}
    </group>
  );
};
