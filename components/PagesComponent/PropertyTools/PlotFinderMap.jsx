"use client";

import {useEffect,useRef,useState} from 'react';
import {MapContainer,TileLayer,useMap} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const norm=x=>String(x??'').trim().toLowerCase();

function ResizeMap() {
    const map=useMap();

    useEffect(()=>{
        let frame;

        const observer=new ResizeObserver(()=>{
            cancelAnimationFrame(frame);
            frame=requestAnimationFrame(()=>{
                map.invalidateSize({pan:false});
            });
        });

        observer.observe(map.getContainer());

        return ()=>{
            cancelAnimationFrame(frame);
            observer.disconnect();
        };
    },[map]);

    return null;
}

function Focus({focus,boundaries}) {
    const map=useMap();

    useEffect(()=>{
        map.stop();

        const societyBounds=boundaries.filter(f=>
            norm(f.properties?.city)===norm(focus.city) &&
            norm(f.properties?.society)===norm(focus.society)
        );

        const data=focus.selected
            ? [focus.selected]
            : focus.level==='society'&&societyBounds.length
                ? societyBounds
                : focus.features;

        if(data.length){
            const bounds=L.geoJSON({
                type:'FeatureCollection',
                features:data
            }).getBounds();

            if(bounds.isValid() &&
                L.latLngBounds([[23.5,60.5],[37.5,78.5]]).contains(bounds)){
                map.fitBounds(bounds,{
                    maxZoom:focus.selected?19:16,
                    padding:[45,45],
                    animate:false
                });

                return;
            }
        }

        map.setView(focus.center,focus.zoom,{
            animate:false
        });

    },[map,focus,boundaries]);

    return null;
}

function LocationMarker({focus}) {
    const map=useMap();

    useEffect(()=>{
        if(!focus.marker||focus.selected) return;

        const marker=L.circleMarker(focus.marker,{
            radius:9,
            color:'#09243e',
            weight:3,
            fillColor:'#ecae40',
            fillOpacity:1
        }).addTo(map);

        const label=document.createElement('span');
        label.textContent=focus.label;

        marker.bindTooltip(label,{
            permanent:focus.level==='city',
            direction:'top',
            offset:[0,-10]
        });

        return ()=>marker.remove();

    },[map,focus]);

    return null;
}

function SocietyLayer({focus,boundaries,overlay}){
    const map=useMap();

    useEffect(()=>{
        if(!overlay||!focus.society)return;

        const rows=boundaries.filter(f=>
            norm(f.properties?.city)===norm(focus.city) &&
            norm(f.properties?.society)===norm(focus.society)
        );

        if(!rows.length)return;

        const layer=L.geoJSON({
            type:'FeatureCollection',
            features:rows
        },{
            style:{
                color:'#ecae40',
                weight:3,
                fillColor:'#ecae40',
                fillOpacity:0.15
            },
            interactive:false
        }).addTo(map);

        return ()=>layer.remove();

    },[map,focus.city,focus.society,boundaries,overlay]);

    return null;
}

function PlotLayer({features,selected,onPick,overlay}){
    const map=useMap();
    const layerRef=useRef(null);
    const pickRef=useRef(onPick);
    const selectedRef=useRef(selected);

    pickRef.current=onPick;
    selectedRef.current=selected;

    const style=f=>{
        const active=String(selectedRef.current?.properties.id)
            ===String(f.properties.id);

        return {
            color:'#09243e',
            weight:active?3:1,
            fillColor:active?'#ecae40':'#8bc4ad',
            fillOpacity:active?0.85:0.45
        };
    };

    useEffect(()=>{
        if(!overlay||!features.length)return;

        const layer=L.geoJSON({
            type:'FeatureCollection',
            features
        },{
            style,
            onEachFeature:(f,l)=>{
                l.on('click',()=>pickRef.current(f));

                const text=document.createElement('span');
                text.textContent='Plot '+f.properties.plotNumber;

                l.bindTooltip(text);
            }
        }).addTo(map);

        layerRef.current=layer;

        return ()=>{
            layer.remove();
            layerRef.current=null;
        };

    },[map,features,overlay]);

    useEffect(()=>{
        layerRef.current?.setStyle(style);
    },[selected]);

    return null;
}

function Zoom(){
    const map=useMap();

    useEffect(()=>{
        const control=L.control.zoom({
            position:'topright'
        }).addTo(map);

        return ()=>control.remove();
    },[map]);

    return null;
}

export default function PlotFinderMap({
    focus,features,selected,onPick,satellite,overlay
}){
    const [boundaries,setBoundaries]=useState([]);

    useEffect(()=>{
        let active=true;

        fetch('/plot-finder/societies.geojson')
            .then(r=>r.ok?r.json():null)
            .then(d=>{
                if(active&&Array.isArray(d?.features)){
                    setBoundaries(d.features.filter(f=>
                        ['Polygon','MultiPolygon'].includes(
                            f.geometry?.type
                        )&&f.properties?.source
                    ));
                }
            })
            .catch(()=>{});

        return ()=>{active=false};
    },[]);

    return <MapContainer
        center={[30.3753,69.3451]}
        zoom={6}
        minZoom={5}
        maxZoom={19}
        maxBounds={[[23.5,60.5],[37.5,78.5]]}
        maxBoundsViscosity={1}
        worldCopyJump={false}
        style={{height:'100%',width:'100%'}}
        scrollWheelZoom
        zoomControl={false}
        preferCanvas={true}
    >
        <TileLayer referrerPolicy="strict-origin-when-cross-origin"
            key={String(satellite)}
            maxZoom={19}
            maxNativeZoom={19}
            keepBuffer={2}
            updateWhenIdle={false}
            updateWhenZooming={true}
            updateInterval={200}
            url={satellite
                ?'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
                :'https://tile.openstreetmap.org/{z}/{x}/{y}.png'}
            attribution={satellite
                ?'Tiles &copy; Esri and imagery contributors'
                :'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}
        />

        <ResizeMap/>
        <Focus focus={focus} boundaries={boundaries}/>
        <LocationMarker focus={focus}/>
        <SocietyLayer
            focus={focus}
            boundaries={boundaries}
            overlay={overlay}
        />
        <PlotLayer
            features={features}
            selected={selected}
            onPick={onPick}
            overlay={overlay}
        />
        <Zoom/>
    </MapContainer>;
}